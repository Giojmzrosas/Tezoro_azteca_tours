import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import TripDetail from '../components/TripDetail'
import { ApiError, isAbortError } from '../services/api'
import { getLodgingDetail } from '../services/alojamientos'
import { getDestinationDetail, getViajes } from '../services/viajes'

export default function LodgingDetailPage() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const load = useCallback(
    async (signal) => {
      setLoading(true)
      setError('')
      setItem(null)
      try {
        const result = await getLodgingDetail(id, { signal })
        if (!result || result.viajeId == null) {
          if (!signal.aborted) setItem(result)
          return
        }
        try {
          const trip = await getDestinationDetail(result.viajeId, { signal })
          const list = await getViajes({}, { signal }).catch(() => [])
          const listing = list.find((entry) => entry.id === result.viajeId)
          if (!signal.aborted) {
            setItem({ ...result, linkedTrip: { ...listing, ...trip } })
          }
        } catch (tripError) {
          if (tripError instanceof ApiError && tripError.status === 404) {
            if (!signal.aborted) setItem(result)
          } else {
            throw tripError
          }
        }
      } catch (loadError) {
        if (!isAbortError(loadError) && !signal.aborted) setError(loadError.message)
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

  return (
    <Layout>
      <section className="detail-page lodging-detail">
        {loading && <p className="center">Cargando alojamiento...</p>}
        {error && (
          <div className="api-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => setRetry((value) => value + 1)}>
              Reintentar
            </button>
          </div>
        )}
        {!loading && !error && !item && (
          <div className="empty-state">
            <h1>Alojamiento no encontrado</h1>
            <p>No encontramos el alojamiento solicitado.</p>
            <Link className="outline-button" to="/alojamiento">
              Volver
            </Link>
          </div>
        )}
        {!loading && !error && item && <TripDetail key={id} item={item} lodging />}
      </section>
    </Layout>
  )
}
