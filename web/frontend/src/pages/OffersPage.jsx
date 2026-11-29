import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DestinationCard from '../components/DestinationCard'
import Layout from '../components/Layout'
import SearchPanel from '../components/SearchPanel'
import { getOffers } from '../services/ofertas'

export default function OffersPage() {
  const [params] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getOffers(Object.fromEntries(params)))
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
        <h1>OFERTAS PARA TU PRÓXIMA AVENTURA</h1>
      </section>
      <SearchPanel preset={Object.fromEntries(params)} />
      <section className="content-section">
        <h2>Ofertas</h2>
        {loading && <p className="center">Buscando ofertas...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">No hay ofertas vigentes para esos filtros.</p>
        )}
        <div className="three-grid">
          {items.map((item) => (
            <DestinationCard item={item} key={item.id} />
          ))}
        </div>
      </section>
    </Layout>
  )
}
