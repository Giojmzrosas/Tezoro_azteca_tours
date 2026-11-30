import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAboutContent } from '../services/acerca'
import { isAbortError } from '../services/api'

export default function AboutPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      setData(await getAboutContent({ signal }))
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
    <main className="about-page">
      <Link className="about-close" to="/" aria-label="Cerrar">
        ×
      </Link>
      <h1>Conoce Tesoro Azteca Tour</h1>
      {loading && <p className="center">Cargando información...</p>}
      {error && (
        <div className="api-error">
          <p>{error}</p>
          <button onClick={() => load()}>Reintentar</button>
        </div>
      )}
      {!loading && !error && !data && (
        <p className="center empty-state">La información no está disponible.</p>
      )}
      {data && (
        <>
          <div className="mission-grid">
            <article>
              <h2>Nuestra Misión</h2>
              <p>{data.mision || 'Información por confirmar.'}</p>
            </article>
            <article>
              <h2>Nuestra Visión</h2>
              <p>{data.vision || 'Información por confirmar.'}</p>
            </article>
          </div>
          <h1>¿Por qué viajar con nosotros?</h1>
          <div className="why-grid">
            {(Array.isArray(data.motivos) ? data.motivos : []).map((motivo) => (
              <article key={motivo.titulo}>
                <div>{motivo.icono}</div>
                <h2>{motivo.titulo}</h2>
                <p>{motivo.descripcion}</p>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
