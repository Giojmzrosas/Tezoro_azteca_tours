import { request } from './api'
import { resolveImage } from './imagenes'

export async function getFavorites(options = {}) {
  const data = await request('/favoritos', options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    id: item.viaje_id,
    favoriteId: item.id,
    viajeId: item.viaje_id,
    imagen: resolveImage(item.imagen_url),
  }))
}

export function addFavorite(viajeId) {
  return request('/favoritos', {
    method: 'POST',
    body: { viaje_id: viajeId },
  })
}

export function removeFavorite(viajeId) {
  return request(`/favoritos/${viajeId}`, {
    method: 'DELETE',
  })
}
