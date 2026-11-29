import { request } from './api'
import { clearSession, getSession, saveSession, NAME_KEY, TOKEN_KEY } from './session'

export async function login(credentials) {
  const data = await request('/login', {
    method: 'POST',
    body: credentials,
  })
  saveSession(data.token, data.nombre)
  return data
}

export function registro(data) {
  return request('/registro', {
    method: 'POST',
    body: data,
  })
}

export { clearSession, getSession, saveSession, NAME_KEY, TOKEN_KEY }
