import '../styles/payment.css'

export function BrandIcon({ brand }) {
  const name = {
    visa: 'Visa',
    mastercard: 'Mastercard',
    amex: 'American Express',
    paypal: 'PayPal',
  }[brand]

  return (
    <svg viewBox="0 0 44 28" role="img" aria-label={name}>
      <rect width="44" height="28" rx="4" fill="var(--payment-badge-bg)" />
      {brand === 'visa' && (
        <text
          x="22"
          y="18"
          textAnchor="middle"
          fontSize="13"
          fontWeight="900"
          fontStyle="italic"
          fill="var(--payment-visa)"
        >
          VISA
        </text>
      )}
      {brand === 'mastercard' && (
        <>
          <circle cx="18" cy="14" r="8" fill="var(--payment-mastercard-red)" />
          <circle
            cx="26"
            cy="14"
            r="8"
            fill="var(--payment-mastercard-orange)"
            fillOpacity=".82"
          />
        </>
      )}
      {brand === 'amex' && (
        <>
          <rect x="4" y="4" width="36" height="20" rx="2" fill="var(--payment-amex)" />
          <text
            x="22"
            y="17"
            textAnchor="middle"
            fontSize="9"
            fontWeight="900"
            fill="var(--payment-badge-bg)"
          >
            AMEX
          </text>
        </>
      )}
      {brand === 'paypal' && (
        <text
          x="22"
          y="18"
          textAnchor="middle"
          fontSize="10"
          fontWeight="900"
          fontStyle="italic"
          fill="var(--payment-paypal)"
        >
          PayPal
        </text>
      )}
    </svg>
  )
}

export default function IconosPago({ selected = null }) {
  return (
    <div className="checkout-accepted">
      <span>Aceptamos</span>
      <div
        className="checkout-brands"
        aria-label="Visa, Mastercard, American Express y PayPal"
      >
        {['visa', 'mastercard', 'amex', 'paypal'].map((brand) => (
          <span key={brand} className={selected && selected !== brand ? 'is-dimmed' : ''}>
            <BrandIcon brand={brand} />
          </span>
        ))}
      </div>
    </div>
  )
}
