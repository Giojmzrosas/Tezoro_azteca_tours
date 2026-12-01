export const DEFAULT_SECTION = 'alojamiento'

export const SEARCH_SECTIONS = [
  {
    id: 'alojamiento',
    label: 'Alojamiento',
    icon: '▰',
    path: '/alojamiento',
  },
  {
    id: 'ofertas',
    label: 'Ofertas',
    icon: '✺',
    path: '/ofertas',
  },
  {
    id: 'paquetes',
    label: 'Paquetes',
    icon: '◈',
    path: '/paquetes',
  },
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

function clean(value) {
  return String(value || '').trim()
}

function validPeople(value) {
  const people = Number(value)
  return Number.isInteger(people) && people >= 1 ? String(people) : ''
}

function validDate(value) {
  const date = clean(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : ''
}

export function getSectionFromLocation(pathname, params) {
  const querySection = params.get('seccion')
  if (VALID_SECTIONS.has(querySection)) {
    return querySection
  }

  const routeSection = SEARCH_SECTIONS.find((section) => section.path === pathname)
  return routeSection?.id || DEFAULT_SECTION
}

export function getSectionPath(section) {
  return (
    SEARCH_SECTIONS.find((candidate) => candidate.id === section)?.path ||
    SEARCH_SECTIONS[0].path
  )
}

export function normalizeSearchFilters(params) {
  return {
    destino: clean(params.get('destino')),
    fecha: validDate(params.get('fecha')),
    personas: validPeople(params.get('personas')),
  }
}

export function buildSearchParams(section, filters) {
  const params = new URLSearchParams()
  params.set('seccion', VALID_SECTIONS.has(section) ? section : DEFAULT_SECTION)

  const destino = clean(filters.destino)
  const fecha = validDate(filters.fecha)
  const personas = validPeople(filters.personas)

  if (destino) {
    params.set('destino', destino)
  }
  if (fecha) {
    params.set('fecha', fecha)
  }
  if (personas) {
    params.set('personas', personas)
  }

  return params
}

export function buildApiFilters(section, filters) {
  const destino = clean(filters.destino)
  const fecha = validDate(filters.fecha)
  const personas = validPeople(filters.personas)

  if (section === 'ofertas') {
    return {
      destino,
      fecha,
    }
  }

  if (section === 'paquetes') {
    return {
      destino,
      fecha,
      personas,
    }
  }

  const monthIndex = fecha ? Number(fecha.slice(5, 7)) - 1 : -1
  return {
    destino,
    mes: MONTHS[monthIndex] || '',
    personas,
  }
}

export function getMonthOptions(date = new Date()) {
  return Array.from({ length: 3 }, (_, index) => {
    const optionDate = new Date(date.getFullYear(), date.getMonth() + index, 1)
    const month = String(optionDate.getMonth() + 1).padStart(2, '0')
    return {
      value: `${optionDate.getFullYear()}-${month}-01`,
      label: MONTHS[optionDate.getMonth()],
    }
  })
}
