import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import ProgresoPago from '../components/ProgresoPago'
import { ApiError, isAbortError } from '../services/api'
import { getPayment } from '../services/pagos'

export default function PaymentSuccessPage() {
  const { id } = useParams()
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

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
        setPayment(await getPayment(numericId, { signal }))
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

  if (notFound) {
    return (
      <Layout>
        <section className="not-found-page">
          <h1>No encontrado</h1>
          <p>No encontramos la confirmación solicitada.</p>
          <Link className="outline-button" to="/">
            Volver al inicio
          </Link>
        </section>
      </Layout>
    )
  }

  return (
    <Layout>
      <section className="success-page">
        <h1>Confirmación de pago</h1>
        {payment && !error && <ProgresoPago current={4} />}
        {loading && <p>Cargando confirmación...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={() => load()}>Reintentar</button>
          </div>
        )}
        {payment && (
          <div className="success-message">
            <div>
              <p>¡Pago {String(payment.estado || '').toLowerCase()}!</p>
              <p>Referencia: {payment.referencia || 'Por confirmar'}</p>
              <p>Total: ${Number(payment.total || 0).toLocaleString('es-MX')} MXN</p>
              <Link className="yellow-button" to="/mis-viajes">
                Ver mis reservas
              </Link>
            </div>
          </div>
        )}
      </section>
    </Layout>
  )
}
