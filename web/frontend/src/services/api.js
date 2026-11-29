import { clearSession, getSession } from './session'

const API_URL = import.meta.env.VITE_API_URL

export async function request(ruta, opciones = {}) {
  const token = getSession().token
  const headers = {
    'Content-Type': 'application/json',
    ...opciones.headers,
  }
  const config = {
    ...opciones,
    headers,
  }

  if (token) headers.Authorization = `Bearer ${token}`
  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body)
  }

  let response
  try {
    response = await fetch(`${API_URL}${ruta}`, config)
  } catch {
    throw new Error('No se pudo conectar con el servidor')
  }

  let data = null
  if (response.status !== 204) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) {
      clearSession()
      window.location.assign('/login')
    }
    throw new Error(data?.message || 'Ocurrió un error al procesar la solicitud')
  }

  return data
}

export { API_URL }
