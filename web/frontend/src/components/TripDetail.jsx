import { useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Icono from './Icono'
import Modal from './Modal'
import useFavorites from '../hooks/useFavorites'
import { addToCart } from '../services/carrito'
import { reservar } from '../services/reservas'
import { getSession } from '../services/session'

const DEFAULT_MAX_ADULTS = 10

function parseIncludes(value) {
  return (Array.isArray(value) ? value : String(value || '').split(';'))
    .flatMap((part) => String(part).split(';'))
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const separator = part.indexOf(':')
      return separator < 0
        ? { title: part, description: '' }
        : {
            title: part.slice(0, separator).trim(),
            description: part.slice(separator + 1).trim(),
          }
    })
    .filter((part) => part.title)
}

export default function TripDetail({
  item,
  lodging = false,
  packageItem = null,
  seats = null,
}) {
  const location = useLocation()
  const navigate = useNavigate()
  const favorites = useFavorites()
  const [adults, setAdults] = useState(1)
  const [cartBusy, setCartBusy] = useState(false)
  const [cartMessage, setCartMessage] = useState('')
  const [reservationOpen, setReservationOpen] = useState(false)
  const [reservationBusy, setReservationBusy] = useState(false)
  const [reservationSuccess, setReservationSuccess] = useState(false)
  const [reservationError, setReservationError] = useState('')
  const [activeInclude, setActiveInclude] = useState(null)
  const pendingReservation = useRef(false)

  const viajeId = lodging ? item.viajeId : (item.viajeId ?? item.id)
  const trip = lodging ? item.linkedTrip : item
  const hasTrip = !lodging || (viajeId != null && Boolean(trip))
  const unavailable = lodging && item.disponibilidad === false
  const knownCount = lodging ? trip?.asientos_disponibles : seats
  const knownSeats = knownCount == null || knownCount === '' ? null : Number(knownCount)
  const maxAdults = Number.isFinite(knownSeats)
    ? Math.max(0, Math.trunc(knownSeats))
    : DEFAULT_MAX_ADULTS
  const soldOut = maxAdults === 0
  const quantity = Math.min(maxAdults, Math.max(1, Math.trunc(Number(adults) || 1)))
  const includes = useMemo(() => parseIncludes(packageItem?.incluye), [packageItem])
  const returnPath = `${location.pathname}${location.search}${location.hash}`

  const requireSession = () => {
    if (getSession().token) return true
    navigate('/login', { state: { from: returnPath } })
    return false
  }

  const addItem = async () => {
    if (!hasTrip || unavailable || soldOut || cartBusy || !requireSession()) return
    setCartBusy(true)
    setCartMessage('')
    try {
      await addToCart({ viajeId, adultos: quantity })
      dispatchEvent(new Event('tat-cart'))
      setCartMessage('Viaje agregado al carrito.')
    } catch (error) {
      setCartMessage(error.message)
    } finally {
      setCartBusy(false)
    }
  }

  const openReservation = () => {
    if (!hasTrip || unavailable || soldOut || reservationSuccess || !requireSession())
      return
    setReservationError('')
    setReservationOpen(true)
  }

  const confirmReservation = async () => {
    if (
      pendingReservation.current ||
      !hasTrip ||
      unavailable ||
      soldOut ||
      reservationSuccess
    )
      return
    pendingReservation.current = true
    setReservationBusy(true)
    setReservationError('')
    try {
      await reservar(viajeId, quantity)
      setReservationSuccess(true)
      setReservationOpen(false)
    } catch (error) {
      setReservationError(error.message)
    } finally {
      pendingReservation.current = false
      setReservationBusy(false)
    }
  }

  return (
    <>
      <h1>
        {lodging
          ? item.nombre || 'Alojamiento'
          : `Detalle de Destino: ${item.titulo || item.nombre}`}
      </h1>
      <div className="detail-grid">
        <img
          className="detail-image"
          src={item.imagen}
          alt={item.nombre || item.destino || 'Viaje'}
        />
        <article className="detail-box">
          {hasTrip && (
            <button
              type="button"
              className="detail-favorite"
              aria-label={
                favorites.isFavorite({ viajeId })
                  ? 'Quitar de favoritos'
                  : 'Agregar a favoritos'
              }
              aria-pressed={favorites.isFavorite({ viajeId })}
              disabled={favorites.isBusy({ viajeId })}
              onClick={() => favorites.toggle({ ...item, viajeId })}
            >
              {favorites.isFavorite({ viajeId }) ? '♥' : '♡'}
            </button>
          )}
          <h2>{item.nombre || item.destino || `Viaje #${viajeId}`}</h2>
          <>
            <p>
              🏨 <b>Hospedaje</b>
              <br />
              {lodging
                ? `${item.nombre} · ${item.destino}`
                : item.hospedaje || 'Por confirmar'}
            </p>
            <p>
              📅 <b>Fechas</b>
              <br />
              {trip?.fechas || 'Por confirmar'}
            </p>
            <p>
              🚌 <b>Transporte</b>
              <br />
              {trip?.transporte || 'Por confirmar'}
            </p>
            <p>
              🎒 <b>Tiempos</b>
              <br />
              {trip?.tiempos || 'Por confirmar'}
            </p>
          </>
          {lodging && item.disponibilidad != null && (
            <p>
              <b>Disponibilidad:</b>{' '}
              {item.disponibilidad ? 'Disponible' : 'No disponible'}
            </p>
          )}
          {trip?.precio != null && (
            <p className="special-price">
              💵 <b>Precio por persona</b>
              <br />
              <strong>${Number(trip.precio).toLocaleString('es-MX')} MXN</strong>
              {!lodging && item.precioAnterior > Number(item.precio) && (
                <del>${item.precioAnterior.toLocaleString('es-MX')} MXN</del>
              )}
            </p>
          )}
          {lodging && item.precio != null && (
            <p>Desde ${Number(item.precio).toLocaleString('es-MX')} MXN por noche</p>
          )}
          {hasTrip && !soldOut && !unavailable && (
            <label className="adult-selector">
              Adultos
              <input
                type="number"
                min="1"
                max={maxAdults}
                value={Math.min(adults, maxAdults)}
                onChange={(event) => {
                  const value = Math.trunc(Number(event.target.value) || 1)
                  setAdults(Math.min(maxAdults, Math.max(1, value)))
                }}
              />
            </label>
          )}
          <div className="detail-actions">
            {hasTrip ? (
              <>
                <button
                  type="button"
                  className="coral-button"
                  onClick={openReservation}
                  disabled={
                    unavailable || soldOut || reservationSuccess || reservationBusy
                  }
                >
                  {unavailable
                    ? 'No disponible'
                    : soldOut
                      ? 'Agotado'
                      : reservationSuccess
                        ? 'Reservado'
                        : 'Reservar'}
                </button>
                <button
                  type="button"
                  className="outline-button"
                  onClick={addItem}
                  disabled={unavailable || soldOut || cartBusy}
                >
                  🛒{' '}
                  {unavailable
                    ? 'No disponible'
                    : soldOut
                      ? 'Agotado'
                      : cartBusy
                        ? 'Agregando...'
                        : 'Agregar a Carrito'}
                </button>
                <Link className="coral-button" to="/carrito">
                  Ver carrito
                </Link>
              </>
            ) : (
              <p className="detail-unavailable" role="status">
                Este alojamiento no tiene un viaje disponible para reservar.
              </p>
            )}
            {lodging && (
              <Link className="outline-button" to="/alojamiento">
                Volver
              </Link>
            )}
          </div>
          {cartMessage && <p role="status">{cartMessage}</p>}
          {reservationError && !reservationOpen && (
            <p className="form-error" role="alert">
              {reservationError}
            </p>
          )}
          {reservationSuccess && (
            <p role="status">
              Reserva creada. <Link to="/mis-viajes">Mis reservas</Link>
            </p>
          )}
          {favorites.error && (
            <p className="form-error" role="alert">
              {favorites.error}
            </p>
          )}
        </article>
      </div>
      {includes.length > 0 && (
        <section className="detail-includes" aria-label="Qué incluye">
          <h2>Qué incluye</h2>
          <div className="include-grid">
            {includes.map((entry, index) => (
              <button
                type="button"
                className="include-item"
                key={`${entry.title}-${index}`}
                onClick={() => setActiveInclude(entry)}
              >
                <Icono name={entry.title} />
                <span>{entry.title}</span>
                <small>Ver detalle</small>
              </button>
            ))}
          </div>
        </section>
      )}
      <Modal
        isOpen={Boolean(activeInclude)}
        onClose={() => setActiveInclude(null)}
        titleId="include-dialog-title"
      >
        <div className="include-modal">
          <Icono name={activeInclude?.title} />
          <h2 id="include-dialog-title">{activeInclude?.title}</h2>
          <p>{activeInclude?.description || 'Incluido en este paquete.'}</p>
        </div>
      </Modal>
      <Modal
        isOpen={reservationOpen}
        onClose={() => {
          if (!reservationBusy) setReservationOpen(false)
        }}
        titleId="reservation-dialog-title"
        initialFocus="[data-reservation-cancel]"
      >
        <div className="reservation-confirmation">
          <h2 id="reservation-dialog-title">Confirmar reserva</h2>
          <p>
            <b>Viaje:</b> {trip?.origen || 'Origen por confirmar'} →{' '}
            {trip?.destino || item.destino || item.nombre}
          </p>
          <p>
            <b>Fecha:</b> {trip?.fecha_salida || trip?.fechas || 'Por confirmar'}
          </p>
          <p>
            <b>Asientos:</b> {quantity}
          </p>
          <p>
            <b>Total:</b> $
            {(Number(trip?.precio || 0) * quantity).toLocaleString('es-MX')} MXN
          </p>
          <p className="reservation-disclaimer">
            Las reservas no se pueden cancelar ni eliminar.
          </p>
          {reservationError && (
            <p className="form-error" role="alert">
              {reservationError}
            </p>
          )}
          <div className="reservation-buttons">
            <button
              type="button"
              className="outline-button"
              data-reservation-cancel
              onClick={() => setReservationOpen(false)}
              disabled={reservationBusy}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="coral-button"
              onClick={confirmReservation}
              disabled={reservationBusy}
            >
              {reservationBusy ? 'Reservando...' : 'Confirmar reserva'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
