import { useCallback, useEffect, useState } from 'react'
import Layout from '../components/Layout'
import TripSuggestions from '../components/TripSuggestions'
import useFavorites from '../hooks/useFavorites'
import { isAbortError } from '../services/api'
import { getReservas } from '../services/reservas'

function formatDate(value) {
  if (!value) {
    return 'Fecha por confirmar'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date)
}

export default function MyTripsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const favorites = useFavorites()

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      setItems(await getReservas({ signal }))
    } catch (loadError) {
      if (!isAbortError(loadError)) {
        setError(loadError.message)
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  return (
    <Layout>
      <section className="my-trips">
        <h1>Tus Próximas Aventuras</h1>
        {loading && <p className="center">Cargando tus reservas...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={() => load()}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <>
            <p className="center empty-state">Aún no tienes reservas.</p>
            <TripSuggestions favorites={favorites} />
          </>
        )}
        {items.map((reservation) => (
          <article className="booking" key={reservation.id}>
            <img
              src={reservation.imagen}
              alt={reservation.nombre || reservation.destino || 'Viaje'}
            />
            <div>
              <h2>{reservation.nombre || `Viaje #${reservation.viaje_id}`}</h2>
              <p>
                {reservation.origen || 'Origen por confirmar'} →{' '}
                {reservation.destino || 'Destino por confirmar'}
                <br />
                Fecha: {formatDate(reservation.fecha_salida)}
                <br />
                Asientos: {reservation.asientos}
                <br />
                Precio: ${Number(reservation.precio || 0).toLocaleString('es-MX')} MXN
              </p>
            </div>
          </article>
        ))}
      </section>
    </Layout>
  )
}
