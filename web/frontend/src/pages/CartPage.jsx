import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import IconosPago from '../components/IconosPago'
import ProgresoPago from '../components/ProgresoPago'
import { isAbortError } from '../services/api'
import { getCart, removeCartItem, updateCartItem } from '../services/carrito'

const EMPTY_CART = { id: null, items: [], total: 0 }

export default function CartPage() {
  const [cart, setCart] = useState(EMPTY_CART)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)
  const navigate = useNavigate()

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      setCart(await getCart({ signal }))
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

  const refresh = async () => {
    setCart(await getCart())
    dispatchEvent(new Event('tat-cart'))
  }

  const update = async (item, adultos) => {
    if (adultos < 1 || busyId != null) {
      return
    }
    setBusyId(item.id)
    setError('')
    try {
      await updateCartItem(item.id, { adultos })
      await refresh()
    } catch (updateError) {
      setError(updateError.message)
    } finally {
      setBusyId(null)
    }
  }

  const remove = async (item) => {
    if (busyId != null) {
      return
    }
    setBusyId(item.id)
    setError('')
    try {
      await removeCartItem(item.id)
      await refresh()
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
          <ProgresoPago current={1} />
          {loading && <p>Cargando carrito...</p>}
          {error && (
            <div className="api-error">
              <p>{error}</p>
              <button onClick={() => load()}>Reintentar</button>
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
                {(item.origen || item.destino) && (
                  <small>
                    {item.origen} {item.origen && item.destino ? '→' : ''} {item.destino}
                  </small>
                )}
                {item.fechas && <small>{item.fechas}</small>}
                <small>{item.adultos} adulto(s)</small>
              </div>
              <strong>${Number(item.subtotal).toLocaleString('es-MX')} MXN</strong>
              <button
                aria-label={`Restar adulto a ${item.nombre}`}
                disabled={busyId != null || item.adultos <= 1}
                onClick={() => update(item, item.adultos - 1)}
              >
                −
              </button>
              <button
                aria-label={`Sumar adulto a ${item.nombre}`}
                disabled={busyId != null}
                onClick={() => update(item, item.adultos + 1)}
              >
                +
              </button>
              <button
                aria-label={`Eliminar ${item.nombre}`}
                disabled={busyId != null}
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

export function OrderSummary({
  items,
  total,
  onPay,
  busy = false,
  disabled = false,
  actionLabel = 'Pagar',
  selectedBrand = null,
}) {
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
        <button
          className="coral-button"
          type="button"
          disabled={busy || disabled}
          onClick={onPay}
        >
          {busy ? 'Procesando...' : actionLabel}
        </button>
      )}
      <IconosPago selected={selectedBrand} />
    </aside>
  )
}
