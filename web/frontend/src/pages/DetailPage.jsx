import { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import TripDetail from '../components/TripDetail'
import { ApiError, isAbortError } from '../services/api'
import { getPackages } from '../services/paquetes'
import { getDestinationDetail, getViajes } from '../services/viajes'

export default function DetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const [item, setItem] = useState(null)
  const [packageItem, setPackageItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [retry, setRetry] = useState(0)

  const load = useCallback(
    async (signal) => {
      const numericId = Number(id)
      if (!Number.isInteger(numericId) || numericId < 1) {
        setNotFound(true)
        setLoading(false)
        return
      }
      setLoading(true)
      setError('')
      setNotFound(false)
      setItem(null)
      try {
        const result = await getDestinationDetail(numericId, { signal })
        const list = await getViajes({}, { signal }).catch(() => [])
        const listing = list.find((entry) => entry.id === numericId)
        if (!signal.aborted) setItem({ ...listing, ...result })
      } catch (loadError) {
        if (isAbortError(loadError) || signal.aborted) return
        if (loadError instanceof ApiError && loadError.status === 404) setNotFound(true)
        else setError(loadError.message)
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    },
    [id],
  )

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load, retry])

  const packageId = new URLSearchParams(location.search).get('paquete')
  useEffect(() => {
    const controller = new AbortController()
    setPackageItem(null)
    getPackages({}, { signal: controller.signal })
      .then((packages) => {
        if (controller.signal.aborted) return
        const linked = packages.filter((candidate) => String(candidate.viajeId) === id)
        const selected = linked.find((candidate) => String(candidate.id) === packageId)
        setPackageItem(selected || linked[0] || null)
      })
      .catch(() => {})
    return () => controller.abort()
  }, [id, packageId])

  return (
    <Layout>
      <section className="detail-page">
        {loading && <p className="center">Cargando detalle...</p>}
        {error && (
          <div className="api-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)}>
              Reintentar
            </button>
          </div>
        )}
        {(notFound || (!loading && !error && !item)) && (
          <div className="empty-state">
            <h1>No encontrado</h1>
            <p>No encontramos el viaje solicitado.</p>
            <Link className="outline-button" to="/viajes">
              Volver al buscador
            </Link>
          </div>
        )}
        {!loading && !error && item && (
          <TripDetail
            key={id}
            item={item}
            packageItem={packageItem}
            seats={item.asientos_disponibles ?? location.state?.asientosDisponibles}
          />
        )}
      </section>
    </Layout>
  )
}
