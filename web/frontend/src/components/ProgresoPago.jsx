import '../styles/payment.css'

const LABELS = ['Carrito', 'Datos de pago', 'Confirmar', 'Listo']

export default function ProgresoPago({ current }) {
  return (
    <nav className="checkout-progress">
      <ol aria-label="Progreso del pago">
        {LABELS.map((label, index) => {
          const step = index + 1
          const done = step < current || current === 4
          return (
            <li
              key={label}
              className={
                step === current ? 'is-current' : done ? 'is-done' : 'is-upcoming'
              }
              aria-current={step === current ? 'step' : undefined}
            >
              <span className="checkout-progress-number" aria-hidden="true">
                {done ? '✓' : step}
              </span>
              <span className="checkout-progress-label">{label}</span>
            </li>
          )
        })}
      </ol>
      <span className="sr-only" role="status" aria-live="polite">
        Paso {current} de 4: {LABELS[current - 1]}
      </span>
    </nav>
  )
}
