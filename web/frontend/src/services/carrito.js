import { request } from './api'
import { resolveImage } from './imagenes'

function normalizeCart(cart) {
  const items = Array.isArray(cart?.items) ? cart.items : []
  return {
    id: cart?.id ?? null,
    total: Number(cart?.total || 0),
    items: items.map((item) => ({
      ...item,
      nombre: item.nombre || `Viaje #${item.viaje_id}`,
      origen: item.origen || '',
      destino: item.destino || '',
      fechas: item.fechas || '',
      imagen: resolveImage(item.imagen_url),
    })),
  }
}

export async function getCart(options = {}) {
  return normalizeCart(await request('/carrito', options))
}

export function addToCart(item) {
  const adultos = Math.max(1, Math.trunc(Number(item.adultos) || 1))
  return request('/carrito', {
    method: 'POST',
    body: {
      viaje_id: item.viajeId ?? item.viaje_id ?? item.id,
      adultos,
    },
  })
}

export function updateCartItem(id, updates) {
  return request(`/carrito/${id}`, {
    method: 'PATCH',
    body: { adultos: updates.adultos },
  })
}

export function removeCartItem(id) {
  return request(`/carrito/${id}`, {
    method: 'DELETE',
  })
}
