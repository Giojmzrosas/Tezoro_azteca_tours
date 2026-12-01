import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import travelers from '../assets/travelers.jpg'
import Layout from '../components/Layout'
import SearchExperience from '../components/SearchExperience'
import { isAbortError } from '../services/api'
import { getHomeDestinations } from '../services/destinos'

export default function HomePage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      setItems(await getHomeDestinations({ signal }))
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
      <section className="hero">
        <h1>DESCUBRE EL TESORO DE VIAJAR</h1>
      </section>
      <SearchExperience />
      <section className="content-section">
        <h2>Descubrir</h2>
        {loading && <p className="center">Cargando destinos...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={() => load()}>Reintentar</button>
          </div>
        )}
        {!loading && !error && items.length === 0 && (
          <p className="center empty-state">No hay destinos destacados por ahora.</p>
        )}
        <div className="discover-grid">
          {items.map((item) => {
            const content = (
              <>
                <img src={item.imagen} alt={item.nombre || 'Destino'} />
                <strong>{item.nombre || 'Destino por confirmar'}</strong>
                {item.viajeId != null && <span>➜</span>}
              </>
            )
            return item.viajeId != null ? (
              <Link
                to={`/destino/${item.viajeId}`}
                className="discover-card"
                key={item.id}
              >
                {content}
              </Link>
            ) : (
              <article className="discover-card informative" key={item.id}>
                {content}
              </article>
            )
          })}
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
