import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout'
import Modal from '../components/Modal'
import ProgresoPago from '../components/ProgresoPago'
import { BrandIcon } from '../components/IconosPago'
import { isAbortError } from '../services/api'
import { getCart } from '../services/carrito'
import { createPayment } from '../services/pagos'
import {
  backspaceAtSeparator,
  cardBrand,
  formatCardNumber,
  formatExpiry,
  formatName,
  formatWithCaret,
  onlyDigits,
  validateCard,
  validateCvv,
  validateExpiry,
  validateName,
} from '../utils/tarjeta'
import { OrderSummary } from './CartPage'

const EMPTY_CART = { id: null, items: [], total: 0 }
const EMPTY_FORM = { nombre: '', tarjeta: '', vence: '', cvv: '' }

export default function PaymentPage() {
  const [cart, setCart] = useState(EMPTY_CART)
  const [form, setForm] = useState(EMPTY_FORM)
  const [touched, setTouched] = useState({})
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const formRef = useRef(null)
  const sendingRef = useRef(false)
  const navigate = useNavigate()

  const load = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      setCart(await getCart({ signal }))
    } catch (loadError) {
      if (!isAbortError(loadError)) setError(loadError.message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load])

  const brand = cardBrand(form.tarjeta)
  const errors = {
    nombre: validateName(form.nombre),
    tarjeta: validateCard(form.tarjeta),
    vence: validateExpiry(form.vence),
    cvv: validateCvv(form.cvv, brand),
  }
  const valid = Object.values(errors).every((message) => !message)
  const total = Number(cart.total).toLocaleString('es-MX')

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }))
    setPaymentError('')
  }

  const formatInput = (event, key, formatter) => {
    const input = event.currentTarget
    const result = formatWithCaret(
      input.value,
      input.selectionStart ?? input.value.length,
      formatter,
    )
    update(key, result.value)
    requestAnimationFrame(() => {
      if (document.activeElement === input) {
        input.setSelectionRange(result.caret, result.caret)
      }
    })
  }

  const handleBackspace = (event, key, formatter) => {
    const input = event.currentTarget
    if (event.key !== 'Backspace' || input.selectionStart !== input.selectionEnd) {
      return
    }
    const result = backspaceAtSeparator(input.value, input.selectionStart, formatter)
    if (!result) return
    event.preventDefault()
    update(key, result.value)
    requestAnimationFrame(() => {
      if (document.activeElement === input) {
        input.setSelectionRange(result.caret, result.caret)
      }
    })
  }

  const showConfirmation = (event) => {
    event.preventDefault()
    setTouched({ nombre: true, tarjeta: true, vence: true, cvv: true })
    if (!valid || busy || sendingRef.current || !cart.id || !cart.items.length) return
    setPaymentError('')
    setConfirming(true)
  }

  const confirmPayment = async () => {
    if (sendingRef.current || !confirming || !valid || !cart.id || !cart.items.length) {
      return
    }
    sendingRef.current = true
    setBusy(true)
    setPaymentError('')
    try {
      // Never send the card fields; the token is purely simulated.
      const payment = await createPayment(cart.id, `tok_sim_${crypto.randomUUID()}`)
      dispatchEvent(new Event('tat-cart'))
      navigate(`/pago-exitoso/${payment.id}`, { replace: true })
    } catch (failure) {
      setPaymentError(failure.message)
      // Keep the cart snapshot and card fields while the error remains in the modal.
    } finally {
      sendingRef.current = false
      setBusy(false)
    }
  }

  const fieldError = (key, id) =>
    touched[key] &&
    errors[key] && (
      <small id={id} className="checkout-error" role="alert" aria-live="polite">
        {errors[key]}
      </small>
    )

  return (
    <Layout>
      <section className="payment-page">
        <div>
          <h1>Pago</h1>
          <ProgresoPago current={confirming && !paymentError ? 3 : valid ? 2 : 1} />
          {loading && <p>Cargando pedido...</p>}
          {error && (
            <div className="api-error" role="alert">
              <p>{error}</p>
              {!cart.id && (
                <button type="button" onClick={() => load()}>
                  Reintentar
                </button>
              )}
            </div>
          )}
          {!loading && cart.items.length === 0 && (
            <p className="empty-state">Tu carrito está vacío.</p>
          )}
          {!loading && cart.items.length > 0 && (
            <form
              ref={formRef}
              className="payment-form"
              noValidate
              onSubmit={showConfirmation}
            >
              <p className="checkout-hint">
                Ingresa los datos de tu tarjeta para revisar el pedido antes de pagar.
              </p>
              <div className="checkout-field">
                <label htmlFor="checkout-name">Nombre en la tarjeta</label>
                <input
                  id="checkout-name"
                  name="cc-name"
                  autoComplete="cc-name"
                  placeholder="Como aparece en la tarjeta"
                  maxLength={26}
                  value={form.nombre}
                  onChange={(event) => update('nombre', formatName(event.target.value))}
                  onBlur={() => setTouched((state) => ({ ...state, nombre: true }))}
                  aria-invalid={!!touched.nombre && !!errors.nombre}
                  aria-describedby={
                    touched.nombre && errors.nombre ? 'checkout-name-error' : undefined
                  }
                />
                {fieldError('nombre', 'checkout-name-error')}
              </div>
              <div className="checkout-field">
                <label htmlFor="checkout-card">Número de tarjeta</label>
                <div className="checkout-card-wrap">
                  <input
                    id="checkout-card"
                    name="cc-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 5678 9012 3456"
                    maxLength={23}
                    value={form.tarjeta}
                    onChange={(event) => formatInput(event, 'tarjeta', formatCardNumber)}
                    onKeyDown={(event) =>
                      handleBackspace(event, 'tarjeta', formatCardNumber)
                    }
                    onBlur={() => setTouched((state) => ({ ...state, tarjeta: true }))}
                    aria-invalid={!!touched.tarjeta && !!errors.tarjeta}
                    aria-describedby={
                      touched.tarjeta && errors.tarjeta
                        ? 'checkout-card-error'
                        : undefined
                    }
                  />
                  {brand && (
                    <span className="checkout-card-icon" aria-hidden="true">
                      <BrandIcon brand={brand} />
                    </span>
                  )}
                </div>
                {fieldError('tarjeta', 'checkout-card-error')}
              </div>
              <div className="checkout-fields-row">
                <div className="checkout-field">
                  <label htmlFor="checkout-expiry">Vencimiento</label>
                  <input
                    id="checkout-expiry"
                    name="cc-exp"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM/AA"
                    maxLength={7}
                    value={form.vence}
                    onChange={(event) => formatInput(event, 'vence', formatExpiry)}
                    onKeyDown={(event) => handleBackspace(event, 'vence', formatExpiry)}
                    onBlur={() => setTouched((state) => ({ ...state, vence: true }))}
                    aria-invalid={!!touched.vence && !!errors.vence}
                    aria-describedby={
                      touched.vence && errors.vence ? 'checkout-expiry-error' : undefined
                    }
                  />
                  {fieldError('vence', 'checkout-expiry-error')}
                </div>
                <div className="checkout-field">
                  <label htmlFor="checkout-cvv">CVV</label>
                  <input
                    id="checkout-cvv"
                    name="cc-csc"
                    type="password"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    maxLength={brand === 'amex' ? 4 : 3}
                    placeholder={brand === 'amex' ? '1234' : '123'}
                    value={form.cvv}
                    onChange={(event) =>
                      update(
                        'cvv',
                        onlyDigits(event.target.value).slice(0, brand === 'amex' ? 4 : 3),
                      )
                    }
                    onBlur={() => setTouched((state) => ({ ...state, cvv: true }))}
                    aria-invalid={!!touched.cvv && !!errors.cvv}
                    aria-describedby={
                      touched.cvv && errors.cvv ? 'checkout-cvv-error' : undefined
                    }
                  />
                  {fieldError('cvv', 'checkout-cvv-error')}
                </div>
              </div>
              <button className="sr-submit" type="submit" tabIndex={-1}>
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
          disabled={loading || !valid || confirming}
          actionLabel="Pagar"
          selectedBrand={brand}
        />
      </section>
      <Modal
        isOpen={confirming}
        onClose={() => {
          if (!sendingRef.current) setConfirming(false)
        }}
        titleId="checkout-confirm-title"
        initialFocus="[data-initial-focus]"
      >
        <div className="checkout-confirm">
          <h2 id="checkout-confirm-title">Confirmar pago</h2>
          <ul>
            {cart.items.map((item) => (
              <li key={item.id}>
                {item.nombre} — {item.adultos}{' '}
                {item.adultos === 1 ? 'asiento' : 'asientos'}
              </li>
            ))}
          </ul>
          <p>
            Total: <strong>${total} MXN</strong>
          </p>
          <p>
            Tarjeta{' '}
            {brand === 'amex'
              ? 'American Express'
              : brand === 'mastercard'
                ? 'Mastercard'
                : 'Visa'}{' '}
            terminada en {onlyDigits(form.tarjeta).slice(-4)}.
          </p>
          <p className="checkout-warning">
            Las reservas no se pueden cancelar ni eliminar.
          </p>
          {paymentError && (
            <div className="api-error" role="alert" aria-live="assertive">
              {paymentError}
            </div>
          )}
          <div className="checkout-confirm-actions">
            <button
              type="button"
              className="outline-button"
              data-initial-focus
              disabled={busy}
              onClick={() => setConfirming(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className="coral-button"
              disabled={busy || !!paymentError}
              onClick={confirmPayment}
            >
              {busy ? 'Procesando...' : 'Confirmar y pagar'}
            </button>
          </div>
          {busy && <p role="status">Procesando tu pago. No cierres esta ventana.</p>}
        </div>
      </Modal>
    </Layout>
  )
}
