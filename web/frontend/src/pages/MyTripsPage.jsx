import { useCallback, useEffect, useState } from 'react'
import Layout from '../components/Layout'
import { resolveImage } from '../services/imagenes'
import { getReservas } from '../services/reservas'

function formatDate(value) {
  if (!value) return 'Fecha por confirmar'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date)
}

function reservationImage(destination = '') {
  const fileName = destination
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
  return resolveImage(`${fileName}.jpg`)
}

export default function MyTripsPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getReservas())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return (
    <Layout>
      <section className="my-trips">
        <h1>Tus Próximas Aventuras</h1>
        {loading && <p className="center">Cargando tus reservas...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">Aún no tienes reservas.</p>
        )}
        {items.map((reservation) => (
          <article className="booking" key={reservation.id}>
            <img src={reservationImage(reservation.destino)} alt={reservation.destino} />
            <div>
              <h2>
                {reservation.origen} → {reservation.destino}
              </h2>
              <p>
                Fecha: {formatDate(reservation.fecha_salida)}
                <br />
                Asientos: {reservation.asientos}
                <br />
                Precio: ${Number(reservation.precio).toLocaleString('es-MX')} MXN
              </p>
            </div>
          </article>
        ))}
      </section>
    </Layout>
  )
}
