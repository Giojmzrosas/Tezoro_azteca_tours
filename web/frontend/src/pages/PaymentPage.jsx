import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { OrderSummary } from './CartPage'
import { getCart } from '../services/carrito'
import { createPayment } from '../services/pagos'

export default function PaymentPage() {
  const [cart, setCart] = useState({ id: null, items: [], total: 0 })
  const [form, setForm] = useState({ nombre: '', tarjeta: '', vence: '', cvv: '' })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const formRef = useRef(null)
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setCart(await getCart())
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    if (!form.nombre.trim()) {
      setError('Ingresa el nombre del titular.')
      return
    }
    const number = form.tarjeta.replace(/\s/g, '')
    if (!/^\d{13,19}$/.test(number)) {
      setError('Ingresa un número de tarjeta válido.')
      return
    }
    if (!/^\d{2}\/\d{2}$/.test(form.vence)) {
      setError('Ingresa el vencimiento en formato MM/AA.')
      return
    }
    if (!/^\d{3,4}$/.test(form.cvv)) {
      setError('Ingresa un CVV válido.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const paymentToken = `tok_sim_${crypto.randomUUID()}`
      const payment = await createPayment(cart.id, paymentToken)
      dispatchEvent(new Event('tat-cart'))
      navigate(`/pago-exitoso/${payment.id}`, { replace: true })
    } catch (paymentError) {
      setError(paymentError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout>
      <section className="payment-page">
        <div>
          <h1>Pago</h1>
          {loading && <p>Cargando pedido...</p>}
          {error && (
            <div className="api-error" role="alert">
              <p>{error}</p>
              {!cart.id && <button onClick={load}>Reintentar</button>}
            </div>
          )}
          {!loading && !error && cart.items.length === 0 && (
            <p className="empty-state">Tu carrito está vacío.</p>
          )}
          {!loading && cart.items.length > 0 && (
            <form ref={formRef} className="payment-form" onSubmit={submit}>
              <label>
                Nombre en la tarjeta
                <input
                  required
                  autoComplete="cc-name"
                  value={form.nombre}
                  onChange={(event) => setForm({ ...form, nombre: event.target.value })}
                />
              </label>
              <label>
                Número de tarjeta
                <input
                  required
                  inputMode="numeric"
                  autoComplete="cc-number"
                  value={form.tarjeta}
                  onChange={(event) => setForm({ ...form, tarjeta: event.target.value })}
                />
              </label>
              <div>
                <label>
                  Vencimiento
                  <input
                    required
                    placeholder="MM/AA"
                    autoComplete="cc-exp"
                    value={form.vence}
                    onChange={(event) => setForm({ ...form, vence: event.target.value })}
                  />
                </label>
                <label>
                  CVV
                  <input
                    required
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    value={form.cvv}
                    onChange={(event) => setForm({ ...form, cvv: event.target.value })}
                  />
                </label>
              </div>
              <button className="sr-submit" disabled={busy}>
                Pagar
              </button>
            </form>
          )}
        </div>
        <OrderSummary
          items={cart.items}
          total={Number(cart.total)}
          onPay={cart.items.length ? () => formRef.current?.requestSubmit() : null}
          busy={busy}
        />
      </section>
    </Layout>
  )
}
