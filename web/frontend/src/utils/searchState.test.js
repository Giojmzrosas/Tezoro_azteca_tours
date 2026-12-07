import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildApiFilters,
  buildSearchParams,
  clampPeople,
  clampBudget,
  formatBudget,
  sanitizeBudgetInput,
  getMonthOptions,
  getSectionFromLocation,
  normalizeSearchFilters,
} from './searchState.js'

test('defaults to alojamiento and lets the section query override the route', () => {
  assert.equal(getSectionFromLocation('/', new URLSearchParams()), 'alojamiento')
  assert.equal(
    getSectionFromLocation('/paquetes', new URLSearchParams('seccion=ofertas')),
    'ofertas',
  )
})
test('normalizes valid categorical filters and ignores old text/date fields', () => {
  assert.deepEqual(
    normalizeSearchFilters(
      new URLSearchParams('tipo=playa&mes=12&personas=5&destino=Cancun&fecha=2027-01-01'),
    ),
    { tipo: 'playa', mes: '12', personas: '5', presupuesto: '' },
  )
  assert.deepEqual(
    normalizeSearchFilters(new URLSearchParams('tipo=otro&mes=13&personas=2.5')),
    { tipo: '', mes: '', personas: '1', presupuesto: '' },
  )
  assert.equal(normalizeSearchFilters(new URLSearchParams('personas=51')).personas, '1')
  assert.equal(normalizeSearchFilters(new URLSearchParams()).personas, '1')
  assert.equal(normalizeSearchFilters(new URLSearchParams('personas=0')).personas, '1')
})
test('persists section and only shared filters', () => {
  const result = buildSearchParams('paquetes', {
    tipo: 'ciudad',
    mes: '3',
    personas: '4',
    destino: 'Cancun',
  })
  assert.equal(result.toString(), 'seccion=paquetes&tipo=ciudad&mes=3&personas=4')
  assert.equal(
    buildSearchParams('paquetes', { personas: '1' }).toString(),
    'seccion=paquetes',
  )
})
test('lodging drops month but other sections keep all filters', () => {
  const filters = { tipo: 'pueblo_magico', mes: '9', personas: '6' }
  assert.deepEqual(buildApiFilters('alojamiento', filters), {
    tipo: 'pueblo_magico',
    personas: '6',
  })
  assert.deepEqual(buildApiFilters('ofertas', filters), filters)
  assert.deepEqual(buildApiFilters('paquetes', filters), filters)
})
test('clamps manual people input to the nearest valid integer', () => {
  assert.equal(clampPeople(''), 1)
  assert.equal(clampPeople('0'), 1)
  assert.equal(clampPeople('2.6'), 3)
  assert.equal(clampPeople('51'), 50)
  assert.equal(clampPeople('nada'), 1)
})

test('manual input does not interpret exponent or hexadecimal syntax as people', () => {
  assert.equal(clampPeople('1e2'), 1)
  assert.equal(clampPeople('0x10'), 1)
  assert.equal(clampPeople('Infinity'), 1)
})

test('malformed URL people values reset to one and never enter the query', () => {
  for (const value of ['-2', '0', '51', '2.5', '1e2', '01', '+2', '']) {
    assert.equal(
      normalizeSearchFilters(new URLSearchParams({ personas: value })).personas,
      '1',
    )
    assert.equal(
      buildSearchParams('ofertas', { personas: value }).toString(),
      'seccion=ofertas',
    )
  }
  assert.equal(buildSearchParams('ofertas', { personas: '50' }).get('personas'), '50')
})

test('valid budget reaches every API section as an integer', () => {
  const filters = normalizeSearchFilters(
    new URLSearchParams('tipo=playa&mes=9&personas=2&presupuesto=250000'),
  )
  assert.equal(filters.presupuesto, '250000')
  assert.equal(buildSearchParams('alojamiento', filters).get('presupuesto'), '250000')
  for (const section of ['alojamiento', 'ofertas', 'paquetes', 'viajes']) {
    assert.equal(buildApiFilters(section, filters).presupuesto, 250000)
  }
})

test('budget survives a section change without dropping the month', () => {
  const initial = normalizeSearchFilters(
    new URLSearchParams('seccion=alojamiento&mes=11&presupuesto=34567'),
  )
  const next = buildSearchParams('ofertas', initial)
  assert.equal(next.toString(), 'seccion=ofertas&mes=11&presupuesto=34567')
  assert.equal(
    buildApiFilters('ofertas', normalizeSearchFilters(next)).presupuesto,
    34567,
  )
})

test('invalid URL budgets are ignored instead of clamped or passed to the API', () => {
  for (const value of [
    '0',
    '-1',
    '1000001',
    '01',
    '1.5',
    '1e3',
    'NaN',
    '1,000',
    ' 2 ',
    '',
  ]) {
    const filters = normalizeSearchFilters(new URLSearchParams({ presupuesto: value }))
    assert.equal(filters.presupuesto, '')
    assert.equal(
      buildSearchParams('paquetes', { presupuesto: value }).has('presupuesto'),
      false,
    )
    assert.equal(
      Object.hasOwn(buildApiFilters('paquetes', filters), 'presupuesto'),
      false,
    )
  }
  assert.equal(
    normalizeSearchFilters(new URLSearchParams('presupuesto=1')).presupuesto,
    '1',
  )
  assert.equal(
    normalizeSearchFilters(new URLSearchParams('presupuesto=1000000')).presupuesto,
    '1000000',
  )
})

test('budget input formats thousands and clamps on blur', () => {
  assert.equal(sanitizeBudgetInput('$1,234mxn56a789'), '1234567')
  assert.equal(sanitizeBudgetInput('0'), '0')
  assert.equal(formatBudget('1234567'), '1,234,567')
  assert.equal(formatBudget(''), '')
  assert.equal(clampBudget('0'), '')
  assert.equal(clampBudget(''), '')
  assert.equal(clampBudget('0005'), '5')
  assert.equal(clampBudget('1000001'), '1000000')
})

test('month options span all twelve numeric months', () => {
  const options = getMonthOptions()
  assert.equal(options.length, 12)
  assert.deepEqual(
    [options[0], options[11]],
    [
      { value: '1', label: 'Enero' },
      { value: '12', label: 'Diciembre' },
    ],
  )
})
