import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { getCart, removeCartItem, updateCartItem } from '../services/carrito'

export default function CartPage() {
  const [cart, setCart] = useState({ id: null, items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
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

  const update = async (item, adultos) => {
    if (adultos < 1 || busyId) return
    setBusyId(item.id)
    setError('')
    try {
      await updateCartItem(item.id, { adultos })
      await load()
      dispatchEvent(new Event('tat-cart'))
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (item) => {
    if (busyId) return
    setBusyId(item.id)
    setError('')
    try {
      await removeCartItem(item.id)
      await load()
      dispatchEvent(new Event('tat-cart'))
    } catch (removeError) {
      setError(removeError.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <Layout>
      <section className="cart-page">
        <div>
          <h1>Carrito</h1>
          {loading && <p>Cargando carrito...</p>}
          {error && (
            <div className="api-error">
              <p>{error}</p>
              <button onClick={load}>Reintentar</button>
            </div>
          )}
          {!loading && !error && cart.items.length === 0 && (
            <p className="empty-state">
              Tu carrito está vacío. Agrega un viaje para continuar.
            </p>
          )}
          {cart.items.map((item) => (
            <article className="cart-item" key={item.id}>
              <img src={item.imagen} alt={item.nombre} />
              <div>
                <b>{item.nombre}</b>
                <small>{item.fechas}</small>
                <small>{item.adultos} adulto(s)</small>
              </div>
              <strong>${Number(item.subtotal).toLocaleString('es-MX')} MXN</strong>
              <button
                aria-label={`Restar adulto a ${item.nombre}`}
                disabled={busyId === item.id || item.adultos <= 1}
                onClick={() => update(item, item.adultos - 1)}
              >
                −
              </button>
              <button
                aria-label={`Sumar adulto a ${item.nombre}`}
                disabled={busyId === item.id}
                onClick={() => update(item, item.adultos + 1)}
              >
                +
              </button>
              <button
                aria-label={`Eliminar ${item.nombre}`}
                disabled={busyId === item.id}
                onClick={() => remove(item)}
              >
                🗑
              </button>
            </article>
          ))}
        </div>
        <OrderSummary
          items={cart.items}
          total={Number(cart.total)}
          onPay={cart.items.length ? () => navigate('/pago') : null}
        />
      </section>
    </Layout>
  )
}

export function OrderSummary({ items, total, onPay, busy = false }) {
  return (
    <aside className="order-summary">
      <h2>Resumen del pedido</h2>
      {items.map((item) => (
        <p key={item.id}>
          <span>{item.adultos}x</span>
          <b>{item.nombre}</b>
        </p>
      ))}
      <hr />
      {items.map((item) => (
        <small key={item.id}>
          <b>{item.nombre}</b>
          <strong>${Number(item.subtotal).toLocaleString('es-MX')} MXN</strong>
        </small>
      ))}
      <div className="order-total">$ {Number(total).toLocaleString('es-MX')} MXN</div>
      {onPay && (
        <button className="coral-button" disabled={busy} onClick={onPay}>
          {busy ? 'Procesando...' : 'Pagar'}
        </button>
      )}
      <div className="payment-logos">VISA　ℙ　▣　●</div>
    </aside>
  )
}
