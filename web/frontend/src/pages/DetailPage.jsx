import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { ApiError, isAbortError } from '../services/api'
import { addToCart } from '../services/carrito'
import { getSession } from '../services/session'
import { getDestinationDetail } from '../services/viajes'

const MAX_ADULTS = 10

export default function DetailPage() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [item, setItem] = useState(null)
  const [adults, setAdults] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const knownSeats = useMemo(() => {
    const value = item?.asientos_disponibles ?? location.state?.asientosDisponibles
    const seats = Number(value)
    return Number.isFinite(seats) ? Math.max(0, seats) : null
  }, [item, location.state])
  const maxAdults = knownSeats == null ? MAX_ADULTS : Math.min(MAX_ADULTS, knownSeats)
  const soldOut = knownSeats === 0

  const load = useCallback(
    async (signal) => {
      const numericId = Number(id)
      if (!Number.isInteger(numericId) || numericId < 1) {
        setNotFound(true)
        setLoading(false)
        return
      }
      setLoading(true)
      setError('')
      setNotFound(false)
      try {
        setItem(await getDestinationDetail(numericId, { signal }))
      } catch (loadError) {
        if (isAbortError(loadError)) {
          return
        }
        if (loadError instanceof ApiError && loadError.status === 404) {
          setNotFound(true)
          return
        }
        setError(loadError.message)
      } finally {
        if (!signal?.aborted) {
          setLoading(false)
        }
      }
    },
    [id],
  )

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  useEffect(() => {
    if (maxAdults > 0 && adults > maxAdults) {
      setAdults(maxAdults)
    }
  }, [adults, maxAdults])

  const addItem = async () => {
    if (!getSession().token) {
      navigate('/login', { state: { from: `/destino/${id}` } })
      return
    }
    if (busy || soldOut || !item) {
      return
    }
    setBusy(true)
    setMessage('')
    const quantity = Math.min(maxAdults, Math.max(1, Math.trunc(Number(adults) || 1)))
    try {
      await addToCart({
        viajeId: item.viajeId,
        adultos: quantity,
      })
      dispatchEvent(new Event('tat-cart'))
      setMessage('Viaje agregado al carrito.')
    } catch (addError) {
      setMessage(addError.message)
    } finally {
      setBusy(false)
    }
  }

  if (notFound) {
    return (
      <Layout>
        <section className="not-found-page">
          <h1>No encontrado</h1>
          <p>No encontramos el viaje solicitado.</p>
          <Link className="outline-button" to="/">
            Volver al inicio
          </Link>
        </section>
      </Layout>
    )
  }

  return (
    <Layout>
      <section className="detail-page">
        {loading && <p className="center">Cargando detalle...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={() => load()}>Reintentar</button>
          </div>
        )}
        {!loading && !error && !item && (
          <p className="center empty-state">No encontramos este viaje.</p>
        )}
        {item && (
          <>
            <h1>Detalle de Destino: {item.titulo || item.nombre}</h1>
            <div className="detail-grid">
              <img
                className="detail-image"
                src={item.imagen}
                alt={item.nombre || item.destino || 'Viaje'}
              />
              <article className="detail-box">
                <h2>{item.nombre || item.destino || `Viaje #${item.id}`}</h2>
                <p>
                  🏨 <b>Hospedaje</b>
                  <br />
                  {item.hospedaje || 'Por confirmar'}
                </p>
                <p>
                  📅 <b>Fechas</b>
                  <br />
                  {item.fechas || 'Por confirmar'}
                </p>
                <p>
                  🚌 <b>Transporte</b>
                  <br />
                  {item.transporte || 'Por confirmar'}
                </p>
                <p>
                  🎒 <b>Tiempos</b>
                  <br />
                  {item.tiempos || 'Por confirmar'}
                </p>
                <p className="special-price">
                  💵 <b>Precio especial</b>
                  <br />
                  <strong>${Number(item.precio || 0).toLocaleString('es-MX')} MXN</strong>
                  {item.precioAnterior > Number(item.precio || 0) && (
                    <del>${item.precioAnterior.toLocaleString('es-MX')} MXN</del>
                  )}
                </p>
                {!soldOut && (
                  <label className="adult-selector">
                    Adultos
                    <input
                      type="number"
                      min="1"
                      max={maxAdults}
                      value={adults}
                      onChange={(event) => {
                        const value = Math.trunc(Number(event.target.value) || 1)
                        setAdults(Math.min(maxAdults, Math.max(1, value)))
                      }}
                    />
                  </label>
                )}
                <div className="detail-actions">
                  <button
                    className="outline-button"
                    onClick={addItem}
                    disabled={busy || soldOut}
                  >
                    🛒 {soldOut ? 'Agotado' : busy ? 'Agregando...' : 'Agregar a Carrito'}
                  </button>
                  <button className="coral-button" onClick={() => navigate('/carrito')}>
                    Ver carrito
                  </button>
                </div>
                {message && <small role="status">{message}</small>}
              </article>
            </div>
          </>
        )}
      </section>
    </Layout>
  )
}
