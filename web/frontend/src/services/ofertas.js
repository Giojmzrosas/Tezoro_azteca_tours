import { request } from './api'
import { resolveImage } from './imagenes'

function queryString(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function getOffers(filters) {
  const data = await request(`/ofertas${queryString(filters)}`)
  return data.map((item) => ({
    ...item,
    precio: item.precio_oferta,
    imagen: resolveImage(item.imagen_url),
  }))
}
