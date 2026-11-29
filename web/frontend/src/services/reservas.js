import { request } from './api'

export function reservar(viajeId, asientos) {
  return request('/reservas', {
    method: 'POST',
    body: {
      viaje_id: viajeId,
      asientos,
    },
  })
}

export function getReservas() {
  return request('/reservas')
}
