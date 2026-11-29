import { request } from './api'
import { getDestinationDetail } from './viajes'

async function enrichCart(cart) {
  const items = await Promise.all(
    cart.items.map(async (item) => {
      try {
        const detail = await getDestinationDetail(item.viaje_id)
        return {
          ...item,
          nombre: detail.nombre,
          fechas: detail.fechas,
          imagen: detail.imagen,
        }
      } catch {
        return {
          ...item,
          nombre: `Viaje ${item.viaje_id}`,
          fechas: 'Fecha por confirmar',
        }
      }
    }),
  )
  return { ...cart, items }
}

export async function getCart() {
  return enrichCart(await request('/carrito'))
}

export function addToCart(item) {
  return request('/carrito', {
    method: 'POST',
    body: {
      viaje_id: item.viajeId || item.viaje_id || item.id,
      adultos: item.adultos || 1,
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
