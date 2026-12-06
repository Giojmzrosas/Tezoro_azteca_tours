import { request } from './api'

export function getProfile(options = {}) {
  return request('/perfil', options)
}

export function updateProfile({ nombre, email }) {
  return request('/perfil', {
    method: 'PUT',
    body: { nombre: nombre.trim(), email: email.trim() },
  })
}

export function changePassword(passwordActual, passwordNueva) {
  return request('/perfil/password', {
    method: 'PUT',
    body: { password_actual: passwordActual, password_nueva: passwordNueva },
  })
}
