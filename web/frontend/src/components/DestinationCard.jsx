import { Link } from 'react-router-dom'

export default function DestinationCard({
  item,
  favorite = false,
  favoriteBusy = false,
  onFavorite,
  to,
  actionLabel = 'Ver viaje',
}) {
  const viajeId = item.viajeId ?? item.viaje_id ?? null
  const target = to ?? (viajeId != null ? `/destino/${viajeId}` : null)

  return (
    <article className="destination-card">
      <img src={item.imagen} alt={item.nombre || 'Destino'} />
      <div className="card-name">{item.nombre || 'Destino por confirmar'}</div>
      {viajeId != null && onFavorite && (
        <button
          className="heart"
          aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          disabled={favoriteBusy}
          onClick={() => onFavorite(item)}
        >
          {favorite ? '♥' : '♡'}
        </button>
      )}
      <div className="card-precio-accion">
        {item.precio != null && (
          <div className="card-price">
            ${Number(item.precio).toLocaleString('es-MX')}mx
            <small>Precio final por persona</small>
          </div>
        )}
        {target ? (
          <Link to={target} className="btn-ver-mas">
            {actionLabel}
          </Link>
        ) : (
          <span className="card-note">Información disponible próximamente</span>
        )}
      </div>
    </article>
  )
}
