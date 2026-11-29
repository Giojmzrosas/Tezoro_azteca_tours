import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DestinationCard from '../components/DestinationCard'
import Layout from '../components/Layout'
import SearchPanel from '../components/SearchPanel'
import { getPackages } from '../services/paquetes'

export default function PackagesPage() {
  const [params] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getPackages(Object.fromEntries(params)))
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [params])

  useEffect(() => {
    load()
  }, [load])

  return (
    <Layout>
      <section className="hero">
        <h1>PAQUETES PARA DESCUBRIR MÉXICO</h1>
      </section>
      <SearchPanel preset={Object.fromEntries(params)} />
      <section className="content-section">
        <h2>Paquetes</h2>
        {loading && <p className="center">Buscando paquetes...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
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
