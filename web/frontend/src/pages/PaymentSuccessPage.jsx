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

  const paymentDate = payment?.fecha ? new Date(payment.fecha) : null
  const formattedDate =
    paymentDate && !Number.isNaN(paymentDate.getTime())
      ? new Intl.DateTimeFormat('es-MX', {
          dateStyle: 'long',
          timeStyle: 'short',
        }).format(paymentDate)
      : 'Por confirmar'
  const formattedTotal =
    payment?.total != null && Number.isFinite(Number(payment.total))
      ? `$${Number(payment.total).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN`
      : 'Por confirmar'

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
        <h1>Pago completado</h1>
        {payment && !error && <ProgresoPago current={4} />}
        {loading && <p role="status">Cargando confirmación...</p>}
        {error && (
          <div className="api-error" role="alert">
            <p>{error}</p>
            <button type="button" onClick={() => load()}>
              Reintentar
            </button>
          </div>
        )}
        {payment && !loading && !error && (
          <div className="success-message">
            <svg
              className="success-icon"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="3" />
              <path
                d="m19 32 9 9 18-19"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <h2>¡Pago realizado con éxito!</h2>
            <p className="success-intro">
              Tu pago se registró correctamente. Consulta los detalles de tu confirmación:
            </p>
            <dl className="success-details">
              <div>
                <dt>Referencia</dt>
                <dd>
                  <strong>{payment.referencia || 'Por confirmar'}</strong>
                </dd>
              </div>
              <div>
                <dt>Estado</dt>
                <dd>
                  {payment.estado
                    ? String(payment.estado).toLocaleLowerCase('es-MX')
                    : 'Por confirmar'}
                </dd>
              </div>
              <div>
                <dt>Total</dt>
                <dd>
                  <strong>{formattedTotal}</strong>
                </dd>
              </div>
              <div>
                <dt>Fecha</dt>
                <dd>{formattedDate}</dd>
              </div>
            </dl>
            <div className="success-actions">
              <Link className="success-primary" to="/mis-viajes">
                Ver mis viajes
              </Link>
              <Link className="success-secondary" to="/">
                Volver al inicio
              </Link>
            </div>
          </div>
        )}
      </section>
    </Layout>
  )
}
