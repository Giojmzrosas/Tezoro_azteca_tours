import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import travelers from '../assets/travelers.jpg'
import Layout from '../components/Layout'
import SearchPanel from '../components/SearchPanel'
import { getHomeDestinations } from '../services/destinos'

export default function HomePage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItems(await getHomeDestinations())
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
      <section className="hero">
        <h1>DESCUBRE EL TESORO DE VIAJAR</h1>
      </section>
      <SearchPanel />
      <section className="content-section">
        <h2>Descubrir</h2>
        {loading && <p className="center">Cargando destinos...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">No hay destinos destacados por ahora.</p>
        )}
        <div className="discover-grid">
          {items.map((item) => (
            <Link to="/viajes" className="discover-card" key={item.id}>
              <img src={item.imagen} alt={item.nombre} />
              <strong>{item.nombre}</strong>
              <span>➜</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="content-section about-preview">
        <h2>Nosotros</h2>
        <div className="about-preview-box">
          <img src={travelers} alt="Viajeros consultando un mapa" />
          <div>
            <div className="stars">★★★★★</div>
            <p>
              Somos tus compañeros de aventura para descubrir México con seguridad,
              comodidad y precios claros.
            </p>
            <Link className="outline-button" to="/acerca">
              Acerca de Nosotros
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  )
}
