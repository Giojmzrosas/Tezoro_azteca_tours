export const TOKEN_KEY = 'token'
export const NAME_KEY = 'nombre'

export function getSession() {
  return {
    token: localStorage.getItem(TOKEN_KEY),
    nombre: localStorage.getItem(NAME_KEY),
  }
}

export function saveSession(token, nombre) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(NAME_KEY, nombre || 'Viajero')
  window.dispatchEvent(new Event('tat-session'))
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(NAME_KEY)
  window.dispatchEvent(new Event('tat-session'))
}
