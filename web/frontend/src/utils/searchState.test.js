import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildApiFilters,
  buildSearchParams,
  clampPeople,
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
    { tipo: 'playa', mes: '12', personas: '5' },
  )
  assert.deepEqual(
    normalizeSearchFilters(new URLSearchParams('tipo=otro&mes=13&personas=2.5')),
    { tipo: '', mes: '', personas: '1' },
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
