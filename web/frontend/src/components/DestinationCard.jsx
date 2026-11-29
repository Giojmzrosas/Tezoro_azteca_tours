import { Link } from 'react-router-dom'

export default function DestinationCard({
  item,
  favorite = false,
  onFavorite,
  to = '/viajes',
  actionLabel = 'Ver viajes',
}) {
  return (
    <article className="destination-card">
      <img src={item.imagen} alt={item.nombre} />
      <div className="card-name">{item.nombre}</div>
      {item.precio != null && (
        <div className="card-price">
          ${Number(item.precio).toLocaleString('es-MX')}mx
          <small>Precio final por persona</small>
        </div>
      )}
      {onFavorite && (
        <button
          className="heart"
          aria-label={favorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
          disabled={item.favoriteBusy}
          onClick={() => onFavorite(item)}
        >
          {favorite ? '♥' : '♡'}
        </button>
      )}
      <Link to={to} className="btn-ver-mas">
        {actionLabel}
      </Link>
    </article>
  )
}
