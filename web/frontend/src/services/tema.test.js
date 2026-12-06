import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { obtenerTema, aplicarTema, alternarTema } from './tema.js'

function setup(saved = null, systemDark = false) {
  const values = new Map(saved === null ? [] : [['tat-tema', saved]])
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }
  globalThis.window = { matchMedia: () => ({ matches: systemDark }) }
  const root = { dataset: {}, style: {} }
  globalThis.document = {
    documentElement: root,
    querySelector: () => null,
  }
  return { values, root }
}

test('uses system preference without saving an implicit choice', () => {
  const { values, root } = setup(null, true)
  assert.equal(obtenerTema(), 'oscuro')
  assert.equal(aplicarTema(obtenerTema()), 'oscuro')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(values.has('tat-tema'), false)
})

test('explicit toggle persists while saved preference overrides the system', () => {
  const { values, root } = setup('claro', true)
  assert.equal(obtenerTema(), 'claro')
  assert.equal(alternarTema(), 'oscuro')
  assert.equal(values.get('tat-tema'), 'oscuro')
  assert.equal(root.dataset.theme, 'dark')
})

test('toggles in both directions even when storage is unavailable', () => {
  const { root } = setup(null, false)
  globalThis.localStorage.getItem = () => {
    throw new Error('Storage blocked')
  }
  globalThis.localStorage.setItem = () => {
    throw new Error('Storage blocked')
  }
  assert.equal(alternarTema(), 'oscuro')
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(alternarTema(), 'claro')
  assert.equal(root.dataset.theme, undefined)
})

test('prepaint sets the theme meta when storage is blocked and the system is dark', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
  const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1]
  assert.ok(script)
  const root = { dataset: {}, style: {} }
  const meta = { content: '#0b3954' }
  runInNewContext(script, {
    localStorage: {
      getItem: () => {
        throw new Error('blocked')
      },
    },
    matchMedia: () => ({ matches: true }),
    document: { documentElement: root, querySelector: () => meta },
  })
  assert.equal(root.dataset.theme, 'dark')
  assert.equal(root.style.colorScheme, 'dark')
  assert.equal(meta.content, '#101e29')
})
