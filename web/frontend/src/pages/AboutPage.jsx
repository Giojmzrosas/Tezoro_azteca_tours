import { useCallback, useEffect, useState } from 'react'
import Layout from '../components/Layout'
import Icono from '../components/Icono'
import { getAboutContent } from '../services/acerca'
import { isAbortError } from '../services/api'

export default function AboutPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      const result = await getAboutContent({ signal })
      if (!signal.aborted) setData(result)
    } catch (loadError) {
      if (!isAbortError(loadError) && !signal.aborted) {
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
  }, [load, retry])

  return (
    <Layout>
      <section className="about-page">
        <h1>Conoce Tesoro Azteca Tour</h1>
        {loading && <p className="center">Cargando información...</p>}
        {error && (
          <div className="api-error" role="alert">
            <p>{error}</p>
            <button onClick={() => setRetry((value) => value + 1)}>Reintentar</button>
          </div>
        )}
        {!loading && !error && !data && (
          <p className="center empty-state">La información no está disponible.</p>
        )}
        {!loading && !error && data && (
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
            <h2 className="why-title">¿Por qué viajar con nosotros?</h2>
            <div className="why-grid">
              {(Array.isArray(data.motivos) ? data.motivos : []).map((motivo, index) => (
                <article key={`${motivo.titulo}-${index}`}>
                  <Icono name={motivo.icono} className="about-icon" />
                  <h3>{motivo.titulo}</h3>
                  <p>{motivo.descripcion}</p>
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </Layout>
  )
}
