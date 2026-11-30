import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DestinationCard from '../components/DestinationCard'
import Layout from '../components/Layout'
import SearchPanel from '../components/SearchPanel'
import { searchLodging } from '../services/alojamientos'
import { isAbortError } from '../services/api'

export default function LodgingPage() {
  const [params] = useSearchParams()
  const filters = useMemo(() => Object.fromEntries(params), [params])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(
    async (signal) => {
      setLoading(true)
      setError('')
      try {
        setItems(await searchLodging(filters, { signal }))
      } catch (loadError) {
        if (!isAbortError(loadError)) {
          setError(loadError.message)
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false)
        }
      }
    },
    [filters],
  )

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  return (
    <Layout>
      <section className="hero">
        <h1>ENCUENTRA TU ALOJAMIENTO</h1>
      </section>
      <SearchPanel preset={filters} />
      <section className="content-section">
        <h2>Alojamientos</h2>
        {loading && <p className="center">Buscando alojamientos...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={() => load()}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">
            No encontramos alojamientos con esos filtros.
          </p>
        )}
        <div className="discover-grid">
          {items.map((item) => (
            <DestinationCard
              item={item}
              key={item.id}
              to="/viajes"
              actionLabel="Ver viajes"
            />
          ))}
        </div>
      </section>
    </Layout>
  )
}
