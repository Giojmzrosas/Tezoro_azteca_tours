import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import ViajeCard from '../components/ViajeCard'
import useFavorites from '../hooks/useFavorites'
import { isAbortError } from '../services/api'
import { reservar } from '../services/reservas'
import { getSession } from '../services/session'
import { getViajes } from '../services/viajes'

export default function Viajes() {
  const [items, setItems] = useState([])
  const [seats, setSeats] = useState({})
  const [status, setStatus] = useState({})
  const [busyTrips, setBusyTrips] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const favorites = useFavorites()
  const navigate = useNavigate()

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      setItems(await getViajes({ signal }))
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

  const reserve = async (item) => {
    if (busyTrips[item.id]) {
      return
    }
    if (!getSession().token) {
      navigate('/login', { state: { from: '/viajes' } })
      return
    }
    const available = Number(item.asientos_disponibles || 0)
    const amount = Math.min(
      available,
      Math.max(1, Math.trunc(Number(seats[item.id]) || 1)),
    )
    if (available < 1) {
      return
    }
    setBusyTrips((current) => ({
      ...current,
      [item.id]: true,
    }))
    setStatus((current) => ({
      ...current,
      [item.id]: 'Procesando...',
    }))
    try {
      await reservar(item.id, amount)
      setStatus((current) => ({
        ...current,
        [item.id]: 'Reserva creada.',
      }))
      await load()
    } catch (reserveError) {
      setStatus((current) => ({
        ...current,
        [item.id]: reserveError.message,
      }))
    } finally {
      setBusyTrips((current) => ({
        ...current,
        [item.id]: false,
      }))
    }
  }

  return (
    <Layout>
      <div className="banner-strip" />
      <section className="results-page">
        <h1>Viajes disponibles</h1>
        {loading && <p className="center">Cargando viajes...</p>}
        {(error || favorites.error) && (
          <div className="api-error">
            <p>{error || favorites.error}</p>
            <button
              onClick={() => {
                load()
                favorites.retry()
              }}
            >
              Reintentar
            </button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">No hay viajes disponibles por ahora.</p>
        )}
        <div className="results-grid">
          {items.map((item) => {
            const available = Number(item.asientos_disponibles || 0)
            return (
              <div className="trip-result" key={item.id}>
                <ViajeCard
                  item={item}
                  favorite={favorites.isFavorite(item)}
                  favoriteBusy={favorites.isBusy(item)}
                  onFavorite={favorites.toggle}
                />
                <div className="seat-controls">
                  <label htmlFor={`seats-${item.id}`}>Asientos</label>
                  <input
                    id={`seats-${item.id}`}
                    type="number"
                    min="1"
                    max={available}
                    disabled={available < 1 || busyTrips[item.id]}
                    value={seats[item.id] || 1}
                    onChange={(event) => {
                      const value = Math.trunc(Number(event.target.value) || 1)
                      setSeats({
                        ...seats,
                        [item.id]: Math.min(available, Math.max(1, value)),
                      })
                    }}
                  />
                  <button
                    disabled={available < 1 || busyTrips[item.id]}
                    onClick={() => reserve(item)}
                  >
                    {available < 1
                      ? 'Agotado'
                      : busyTrips[item.id]
                        ? 'Reservando...'
                        : 'Reservar'}
                  </button>
                </div>
                {status[item.id] && (
                  <p className="reservation-status">{status[item.id]}</p>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </Layout>
  )
}
