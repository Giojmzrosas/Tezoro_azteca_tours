import { request } from './api'
import { resolveImage } from './imagenes'

function queryString(filters = {}) {
  const params = new URLSearchParams()
  const destino = String(filters.destino || '').trim()
  const fecha = String(filters.fecha || '').trim()
  const personas = Number(filters.personas)

  if (destino) {
    params.set('destino', destino)
  }
  if (fecha) {
    params.set('fecha', fecha)
  }
  if (Number.isInteger(personas) && personas >= 1) {
    params.set('personas', personas)
  }

  const query = params.toString()
  return query ? `?${query}` : ''
}

export async function getPackages(filters, options = {}) {
  const data = await request(`/paquetes${queryString(filters)}`, options)
  const items = Array.isArray(data) ? data : []
  return items.map((item) => ({
    ...item,
    viajeId: item.viaje_id ?? null,
    imagen: resolveImage(item.imagen_url),
  }))
}
