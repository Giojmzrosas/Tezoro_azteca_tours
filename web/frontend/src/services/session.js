export const TOKEN_KEY = 'token'
export const NAME_KEY = 'nombre'
export const RETURN_PATH_KEY = 'tat-return-path'

export function getSession() {
  return {
    token: localStorage.getItem(TOKEN_KEY),
    nombre: localStorage.getItem(NAME_KEY),
  }
}

export function saveSession(token, nombre) {
  localStorage.setItem(TOKEN_KEY, token)
  if (nombre?.trim()) localStorage.setItem(NAME_KEY, nombre.trim())
  else localStorage.removeItem(NAME_KEY)
  window.dispatchEvent(new Event('tat-session'))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(NAME_KEY)
  window.dispatchEvent(new Event('tat-session'))
}

export function saveReturnPath(path) {
  if (path && !path.startsWith('/login')) {
    sessionStorage.setItem(RETURN_PATH_KEY, path)
  }
}

export function consumeReturnPath() {
  const path = sessionStorage.getItem(RETURN_PATH_KEY)
  sessionStorage.removeItem(RETURN_PATH_KEY)
  return path
}
