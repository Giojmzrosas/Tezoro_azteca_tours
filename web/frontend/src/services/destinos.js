import { request } from './api'
import { resolveImage } from './imagenes'

export async function getHomeDestinations(options = {}) {
  const data = await request('/destinos-destacados', options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    viajeId: item.viaje_id ?? null,
    imagen: resolveImage(item.imagen_url),
  }))
}
