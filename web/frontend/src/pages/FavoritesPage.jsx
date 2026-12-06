import DestinationCard from '../components/DestinationCard'
import TripSuggestions from '../components/TripSuggestions'
import Layout from '../components/Layout'
import useFavorites from '../hooks/useFavorites'

export default function FavoritesPage() {
  const favorites = useFavorites()

  return (
    <Layout>
      <section className="favorites-page">
        <h1>Tus Destinos Favoritos</h1>
        {favorites.loading && <p className="center">Cargando favoritos...</p>}
        {favorites.error && (
          <div className="api-error">
            <p>{favorites.error}</p>
            <button onClick={() => favorites.retry()}>Reintentar</button>
          </div>
        )}
        {!favorites.loading && !favorites.error && favorites.items.length === 0 && (
          <div className="empty-favorites">
            <div className="map-icon">🗺️</div>
            <div>
              <p>¡Tu lista de favoritos está vacía!</p>
              <p>Explora los viajes disponibles y guarda tu próxima aventura.</p>
            </div>
            <span>★★★</span>
          </div>
        )}
        {!favorites.loading && !favorites.error && favorites.items.length === 0 && (
          <TripSuggestions favorites={favorites} />
        )}
        <div className="three-grid">
          {favorites.items.map((item) => (
            <DestinationCard
              key={item.viajeId}
              item={item}
              favorite
              favoriteBusy={favorites.isBusy(item)}
              onFavorite={favorites.toggle}
              actionLabel="Ver viaje"
            />
          ))}
        </div>
      </section>
    </Layout>
  )
}
