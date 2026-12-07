export const DEFAULT_SECTION = 'alojamiento'
export const SEARCH_SECTIONS = [
  { id: 'alojamiento', label: 'Alojamiento', icon: '▰', path: '/alojamiento' },
  { id: 'ofertas', label: 'Ofertas', icon: '✺', path: '/ofertas' },
  { id: 'paquetes', label: 'Paquetes', icon: '◈', path: '/paquetes' },
]
const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]
const VALID_SECTIONS = new Set(SEARCH_SECTIONS.map((section) => section.id))
const VALID_TYPES = new Set(['pueblo_magico', 'ciudad', 'playa'])
function validBudget(value) {
  const text = String(value ?? '')
  return /^[1-9]\d{0,6}$/.test(text) && Number(text) <= 1000000 ? text : ''
}

export function sanitizeBudgetInput(value) {
  return String(value ?? '')
    .replace(/\D/g, '')
    .slice(0, 7)
}

export function formatBudget(value) {
  const digits = sanitizeBudgetInput(value)
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export function clampBudget(value) {
  const digits = sanitizeBudgetInput(value)
  return digits && Number(digits) ? String(Math.min(1000000, Number(digits))) : ''
}

function validPeople(value) {
  const text = String(value ?? '').trim()
  return /^[1-9]\d*$/.test(text) && Number(text) <= 50 ? String(Number(text)) : '1'
}

export function clampPeople(value) {
  const text = String(value ?? '').trim()
  if (!/^\d+(?:\.\d+)?$/.test(text)) return 1
  const count = Number(text)
  return Number.isFinite(count) ? Math.min(50, Math.max(1, Math.round(count))) : 1
}
export function normalizeSearchFilters(params) {
  const tipo = params.get('tipo')
  const mes = params.get('mes')
  return {
    tipo: VALID_TYPES.has(tipo) ? tipo : '',
    mes: /^(?:[1-9]|1[0-2])$/.test(mes || '') ? mes : '',
    personas: validPeople(params.get('personas')),
    presupuesto: validBudget(params.get('presupuesto')),
  }
}
export function getSectionFromLocation(pathname, params) {
  const querySection = params.get('seccion')
  if (VALID_SECTIONS.has(querySection)) return querySection
  return (
    SEARCH_SECTIONS.find((section) => section.path === pathname)?.id || DEFAULT_SECTION
  )
}
export function getSectionPath(section) {
  return (
    SEARCH_SECTIONS.find((item) => item.id === section)?.path || SEARCH_SECTIONS[0].path
  )
}
export function buildSearchParams(section, filters) {
  const params = new URLSearchParams()
  params.set('seccion', VALID_SECTIONS.has(section) ? section : DEFAULT_SECTION)
  const normalized = normalizeSearchFilters(new URLSearchParams(filters))
  for (const [key, value] of Object.entries(normalized)) {
    if (value && (key !== 'personas' || value !== '1')) params.set(key, value)
  }
  return params
}
export function buildApiFilters(section, filters) {
  const { tipo, mes, personas, presupuesto } = filters
  const validPresupuesto = validBudget(presupuesto)
  return {
    ...(tipo ? { tipo } : {}),
    ...(mes && section !== 'alojamiento' ? { mes } : {}),
    ...(personas ? { personas } : {}),
    ...(validPresupuesto ? { presupuesto: Number(validPresupuesto) } : {}),
  }
}
export function getMonthOptions() {
  return MONTHS.map((label, index) => ({ value: String(index + 1), label }))
}
