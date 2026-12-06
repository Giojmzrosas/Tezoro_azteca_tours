import assert from 'node:assert/strict'
import test from 'node:test'
import { getSession, saveSession } from './session.js'

test('a session without a supplied name does not invent a user name', () => {
  const data = new Map()
  globalThis.localStorage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
  globalThis.window = { dispatchEvent: () => {} }
  saveSession('token', '')
  assert.deepEqual(getSession(), { token: 'token', nombre: null })
  saveSession('token', '  Ana López  ')
  assert.deepEqual(getSession(), { token: 'token', nombre: 'Ana López' })
})
