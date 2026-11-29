import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { getPayment } from '../services/pagos'

export default function PaymentSuccessPage() {
  const { id } = useParams()
  const [payment, setPayment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setPayment(await getPayment(id))
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  return (
    <Layout>
      <section className="success-page">
        {loading && <p>Cargando confirmación...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {payment && (
          <div className="success-message">
            <div>
              <p>¡Pago {payment.estado.toLowerCase()}!</p>
              <p>Referencia: {payment.referencia}</p>
              <p>Total: ${Number(payment.total).toLocaleString('es-MX')} MXN</p>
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
