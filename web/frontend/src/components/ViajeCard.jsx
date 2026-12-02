import { Link } from 'react-router-dom'

function formatDate(value) {
  if (!value) return 'Fecha por confirmar'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'long',
    timeStyle: value.includes?.('T') ? 'short' : undefined,
  }).format(date)
}

export default function ViajeCard({ item, favorite, favoriteBusy, onFavorite }) {
  const origin = item.origen || 'Origen por confirmar'
  const destination = item.destino || item.nombre || 'Destino nacional'
  const available = Number(item.asientos_disponibles ?? 0)

  return (
    <article className="destination-card viaje-card">
      <img src={item.imagen} alt={`${origin} a ${destination}`} />
      {onFavorite && (
        <button
          className="heart"
          aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          disabled={favoriteBusy}
          onClick={() => onFavorite(item)}
        >
          {favorite ? '♥' : '♡'}
        </button>
      )}
      <div className="viaje-card-body">
        <div className="viaje-route">
          <span>{origin}</span>
          <b aria-hidden="true">→</b>
          <span>{destination}</span>
        </div>
        <p className="viaje-date">{formatDate(item.fecha_salida)}</p>
        <p className="viaje-seats">
          {available} asiento{available === 1 ? '' : 's'} disponible
          {available === 1 ? '' : 's'}
        </p>
        <div className="card-precio-accion">
          <div className="card-price">
            {Number(item.precio || 0).toLocaleString('es-MX', {
              style: 'currency',
              currency: 'MXN',
            })}
            <small>Precio por persona</small>
          </div>
          <Link
            className="btn-ver-mas"
            to={`/destino/${item.id}`}
            state={{ asientosDisponibles: available }}
          >
            Ver detalle
          </Link>
        </div>
      </div>
    </article>
  )
}
