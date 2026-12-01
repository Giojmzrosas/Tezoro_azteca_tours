import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildApiFilters,
  buildSearchParams,
  getSectionFromLocation,
  normalizeSearchFilters,
} from './searchState.js'

test('uses alojamiento as the default section', () => {
  assert.equal(getSectionFromLocation('/', new URLSearchParams()), 'alojamiento')
})

test('the section query parameter takes precedence over the route', () => {
  const params = new URLSearchParams('seccion=ofertas')

  assert.equal(getSectionFromLocation('/paquetes', params), 'ofertas')
})

test('normalizes all shared filters from the URL', () => {
  const params = new URLSearchParams('destino=%20Cancun%20&fecha=2027-01-01&personas=3')

  assert.deepEqual(normalizeSearchFilters(params), {
    destino: 'Cancun',
    fecha: '2027-01-01',
    personas: '3',
  })
})

test('keeps the active section and every shared filter in the URL', () => {
  const params = buildSearchParams('paquetes', {
    destino: 'Cancun',
    fecha: '2027-01-01',
    personas: '2',
  })

  assert.equal(
    params.toString(),
    'seccion=paquetes&destino=Cancun&fecha=2027-01-01&personas=2',
  )
})

test('builds only lodging API filters', () => {
  assert.deepEqual(
    buildApiFilters('alojamiento', {
      destino: 'Cancun',
      fecha: '2027-01-01',
      personas: '2',
    }),
    {
      destino: 'Cancun',
      mes: 'Enero',
      personas: '2',
    },
  )
})

test('builds only offers API filters', () => {
  assert.deepEqual(
    buildApiFilters('ofertas', {
      destino: 'Cancun',
      fecha: '2027-01-01',
      personas: '2',
    }),
    {
      destino: 'Cancun',
      fecha: '2027-01-01',
    },
  )
})

test('builds only package API filters', () => {
  assert.deepEqual(
    buildApiFilters('paquetes', {
      destino: 'Cancun',
      fecha: '2027-01-01',
      personas: '2',
    }),
    {
      destino: 'Cancun',
      fecha: '2027-01-01',
      personas: '2',
    },
  )
})
