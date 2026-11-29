import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import ViajeCard from '../components/ViajeCard'
import { getFavorites, toggleFavorite } from '../services/favoritos'
import { reservar } from '../services/reservas'
import { getSession } from '../services/session'
import { getViajes } from '../services/viajes'

export default function Viajes() {
  const [items, setItems] = useState([])
  const [favorites, setFavorites] = useState([])
  const [seats, setSeats] = useState({})
  const [status, setStatus] = useState({})
  const [busyTrips, setBusyTrips] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const trips = await getViajes()
      setItems(trips)
      if (getSession().token) {
        setFavorites(await getFavorites())
      }
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const favorite = async (item) => {
    if (!getSession().token) {
      navigate('/login', { state: { from: '/viajes' } })
      return
    }
    const active = favorites.some((entry) => entry.viajeId === item.id)
    try {
      setFavorites(await toggleFavorite(item, active))
    } catch (favoriteError) {
      setError(favoriteError.message)
    }
  }

  const reserve = async (item) => {
    if (busyTrips[item.id]) return
    if (!getSession().token) {
      navigate('/login', { state: { from: '/viajes' } })
      return
    }
    const amount = Number(seats[item.id] || 1)
    setBusyTrips((current) => ({ ...current, [item.id]: true }))
    setStatus((current) => ({ ...current, [item.id]: 'Procesando...' }))
    try {
      await reservar(item.id, amount)
      setStatus((current) => ({ ...current, [item.id]: 'Reserva creada.' }))
      await load()
    } catch (reserveError) {
      setStatus((current) => ({ ...current, [item.id]: reserveError.message }))
    } finally {
      setBusyTrips((current) => ({ ...current, [item.id]: false }))
    }
  }

  return (
    <Layout>
      <div className="banner-strip" />
      <section className="results-page">
        <h1>Viajes disponibles</h1>
        {loading && <p className="center">Cargando viajes...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">No hay viajes disponibles por ahora.</p>
        )}
        <div className="results-grid">
          {items.map((item) => (
            <div className="trip-result" key={item.id}>
              <ViajeCard
                item={item}
                favorite={favorites.some((entry) => entry.viajeId === item.id)}
                onFavorite={favorite}
              />
              <div className="seat-controls">
                <label htmlFor={`seats-${item.id}`}>Asientos</label>
                <input
                  id={`seats-${item.id}`}
                  type="number"
                  min="1"
                  max={item.asientos_disponibles}
                  value={seats[item.id] || 1}
                  onChange={(event) =>
                    setSeats({ ...seats, [item.id]: event.target.value })
                  }
                />
                <button disabled={busyTrips[item.id]} onClick={() => reserve(item)}>
                  {busyTrips[item.id] ? 'Reservando...' : 'Reservar'}
                </button>
              </div>
              {status[item.id] && <p className="reservation-status">{status[item.id]}</p>}
            </div>
          ))}
        </div>
      </section>
    </Layout>
  )
}
