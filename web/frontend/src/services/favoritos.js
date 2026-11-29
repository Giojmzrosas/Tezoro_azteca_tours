import { request } from './api'
import { resolveImage } from './imagenes'

export async function getFavorites() {
  const data = await request('/favoritos')
  return data.map((item) => ({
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

export async function toggleFavorite(item, favorite) {
  if (favorite) {
    await removeFavorite(item.viajeId || item.id)
  } else {
    await addFavorite(item.viajeId || item.id)
  }
  return getFavorites()
}
