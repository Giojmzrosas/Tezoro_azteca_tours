import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ViajeCard from './ViajeCard'
import { getViajes } from '../services/viajes'

export default function TripSuggestions({ favorites }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    getViajes({}, { signal: controller.signal })
      .then((trips) => {
        if (controller.signal.aborted) return
        const now = Date.now()
        setItems(
          trips
            .filter((trip) => {
              const departure = Date.parse(trip.fecha_salida)
              return (
                Number.isFinite(departure) &&
                departure >= now &&
                Number(trip.asientos_disponibles) > 0
              )
            })
            .sort((a, b) => Date.parse(a.fecha_salida) - Date.parse(b.fecha_salida))
            .slice(0, 3),
        )
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setError(failure.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])
  if (error) return null
  return (
    <section className="trip-suggestions" aria-label="Te sugerimos estos viajes">
      {loading && <p role="status">Buscando próximos viajes...</p>}
      {items.length > 0 && (
        <>
          <h2>Te sugerimos estos viajes</h2>
          <div className="results-grid">
            {items.map((item) => (
              <ViajeCard
                key={item.id}
                item={item}
                favorite={favorites.isFavorite(item)}
                favoriteBusy={favorites.isBusy(item)}
                onFavorite={favorites.toggle}
              />
            ))}
          </div>
          <Link className="outline-button" to="/viajes">
            Explorar más en el buscador
          </Link>
        </>
      )}
    </section>
  )
}
