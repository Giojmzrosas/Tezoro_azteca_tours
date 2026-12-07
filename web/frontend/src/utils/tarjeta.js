// Pure formatting and local validation only. Never send card fields to the API.
export const onlyDigits = (value) => String(value ?? '').replace(/\D/g, '')

export function formatName(value) {
  return String(value ?? '')
    .replace(/[^\p{L} .\-'’]/gu, '')
    .replace(/^ +/, '')
    .slice(0, 26)
}

export function validateName(value) {
  const letters = String(value).match(/\p{L}/gu) || []
  return value === formatName(value) && letters.length >= 2 && value.length <= 26
    ? ''
    : 'Ingresa al menos 2 letras en el nombre del titular.'
}

export function cardBrand(value) {
  const digits = onlyDigits(value)
  if (/^4/.test(digits)) return 'visa'
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'mastercard'
  if (/^3[47]/.test(digits)) return 'amex'
  return null
}

export function formatCardNumber(value) {
  const digits = onlyDigits(value).slice(0, cardBrand(value) === 'amex' ? 15 : 19)
  const groups = cardBrand(digits) === 'amex' ? [4, 6, 5] : [4, 4, 4, 4, 3]
  let offset = 0
  return groups
    .map((size) => {
      const group = digits.slice(offset, offset + size)
      offset += size
      return group
    })
    .filter(Boolean)
    .join(' ')
}

export function formatExpiry(value) {
  let digits = onlyDigits(value)
  // Pasted MM/YYYY should be normalized to MM/YY.
  if (/^\d{2}(?:19|20)\d{2}$/.test(digits)) {
    digits = digits.slice(0, 2) + digits.slice(4)
  }
  if (digits.length === 1 && Number(digits) > 1) digits = `0${digits}`
  digits = digits.slice(0, 4)
  return digits.length >= 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function formatWithCaret(raw, caret, formatter) {
  const value = formatter(raw)
  const digitCount = onlyDigits(String(raw).slice(0, caret)).length
  if (digitCount === 0) return { value, caret: 0 }
  let position = 0
  let seen = 0
  while (position < value.length && seen < digitCount) {
    if (/\d/.test(value[position])) seen += 1
    position += 1
  }
  if (value[position] === '/' || value[position] === ' ') position += 1
  return { value, caret: position }
}

export function backspaceAtSeparator(value, caret, formatter) {
  if (caret < 2 || !/[ /]/.test(value[caret - 1])) return null
  if (value[caret - 1] === '/') {
    const next = formatter(value.slice(0, caret - 2))
    return { value: next, caret: next.length }
  }
  return formatWithCaret(
    value.slice(0, caret - 2) + value.slice(caret),
    caret - 2,
    formatter,
  )
}

export function validLuhn(value) {
  const digits = onlyDigits(value)
  if (!/^\d{13,19}$/.test(digits)) return false
  let sum = 0
  for (let i = digits.length - 1, double = false; i >= 0; i -= 1, double = !double) {
    let digit = Number(digits[i])
    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

export function validateCard(value) {
  const digits = onlyDigits(value)
  const brand = cardBrand(digits)
  const correctLength =
    brand === 'amex'
      ? digits.length === 15
      : brand === 'visa'
        ? [13, 16, 19].includes(digits.length)
        : digits.length === 16
  return brand && correctLength && validLuhn(digits) ? '' : 'Número de tarjeta inválido'
}

export function validateExpiry(value, now = new Date()) {
  if (!/^\d{2}\/\d{2}$/.test(value)) return 'Ingresa el vencimiento en formato MM/AA.'
  const [month, year] = value.split('/').map(Number)
  const start = now.getFullYear() * 12 + now.getMonth()
  const expiration = (2000 + year) * 12 + month - 1
  if (month < 1 || month > 12 || expiration < start || expiration > start + 240) {
    return 'Ingresa una fecha de vencimiento vigente (máximo 20 años).'
  }
  return ''
}

export const validateCvv = (value, brand) => {
  const length = brand === 'amex' ? 4 : 3
  return new RegExp(`^\\d{${length}}$`).test(value)
    ? ''
    : `Ingresa un CVV de ${length} dígitos.`
}
