import { request } from './api'
import { resolveImage } from './imagenes'

export async function getReservas(options = {}) {
  const data = await request('/reservas', options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    nombre: item.nombre || `Viaje #${item.viaje_id}`,
    imagen: resolveImage(item.imagen_url),
  }))
}

export function reservar(viajeId, asientos) {
  const cantidad = Math.max(1, Math.trunc(Number(asientos) || 1))
  return request('/reservas', {
    method: 'POST',
    body: {
      viaje_id: viajeId,
      asientos: cantidad,
    },
  })
}
