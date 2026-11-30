import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DestinationCard from '../components/DestinationCard'
import Layout from '../components/Layout'
import SearchPanel from '../components/SearchPanel'
import { isAbortError } from '../services/api'
import { getPackages } from '../services/paquetes'

export default function PackagesPage() {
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
        setItems(await getPackages(filters, { signal }))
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
        <h1>PAQUETES PARA DESCUBRIR MÉXICO</h1>
      </section>
      <SearchPanel preset={filters} />
      <section className="content-section">
        <h2>Paquetes</h2>
        {loading && <p className="center">Buscando paquetes...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={() => load()}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">No encontramos paquetes con esos filtros.</p>
        )}
        <div className="three-grid package-grid">
          {items.map((item) => (
            <DestinationCard item={item} key={item.id} />
          ))}
        </div>
      </section>
    </Layout>
  )
}
