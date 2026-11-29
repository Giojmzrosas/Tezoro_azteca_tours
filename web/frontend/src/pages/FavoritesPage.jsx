import { useCallback, useEffect, useState } from 'react'
import Layout from '../components/Layout'
import DestinationCard from '../components/DestinationCard'
import { getFavorites, toggleFavorite } from '../services/favoritos'

export default function FavoritesPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getFavorites())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const remove = async (item) => {
    try {
      setItems(await toggleFavorite(item, true))
    } catch (removeError) {
      setError(removeError.message)
    }
  }

  return (
    <Layout>
      <section className="favorites-page">
        <h1>Tus Destinos Favoritos</h1>
        {loading && <p className="center">Cargando favoritos...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="empty-favorites">
            <div className="map-icon">🗺️</div>
            <div>
              <p>¡Tu lista de favoritos está vacía!</p>
              <p>Explora los viajes disponibles y guarda tu próxima aventura.</p>
            </div>
            <span>★★★</span>
          </div>
        )}
        <div className="three-grid">
          {items.map((item) => (
            <DestinationCard
              key={item.viajeId}
              item={item}
              favorite
              onFavorite={remove}
              to={`/destino/${item.viajeId}`}
              actionLabel="Ver viaje"
            />
          ))}
        </div>
      </section>
    </Layout>
  )
}
