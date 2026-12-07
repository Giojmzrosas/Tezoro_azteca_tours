import { request } from './api'
import { resolveImage } from './imagenes'

function queryString(filters = {}) {
  const params = new URLSearchParams()
  for (const key of ['tipo', 'mes', 'personas', 'presupuesto']) {
    if (filters[key]) params.set(key, filters[key])
  }
  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function getOffers(filters, options = {}) {
  const data = await request(`/ofertas${queryString(filters)}`, options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    viajeId: item.viaje_id ?? null,
    precio: item.precio_oferta,
    imagen: resolveImage(item.imagen_url),
  }))
}
