import { clearSession, getSession, saveReturnPath } from './session'

const API_URL = import.meta.env.VITE_API_URL

export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export function isAbortError(error) {
  return error?.name === 'AbortError'
}

export async function request(ruta, opciones = {}) {
  const requestToken = getSession().token
  const headers = {
    'Content-Type': 'application/json',
    ...opciones.headers,
  }
  const config = {
    ...opciones,
    headers,
  }

  if (requestToken) {
    headers.Authorization = `Bearer ${requestToken}`
  }
  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body)
  }

  let response
  try {
    response = await fetch(`${API_URL}${ruta}`, config)
  } catch (error) {
    if (isAbortError(error)) {
      throw error
    }
    throw new ApiError('No se pudo conectar con el servidor')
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
    if (response.status === 401 && requestToken && getSession().token === requestToken) {
      saveReturnPath(
        `${window.location.pathname}${window.location.search}${window.location.hash}`,
      )
      clearSession()
      window.location.assign('/login')
    }
    throw new ApiError(
      data?.message || data?.detail || 'Ocurrió un error al procesar la solicitud',
      response.status,
      data,
    )
  }

  return data
}

export { API_URL }
