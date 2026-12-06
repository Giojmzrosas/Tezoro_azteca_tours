import { request } from './api'
import { resolveImage } from './imagenes'

function slug(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function mapViaje(viaje) {
  return {
    ...viaje,
    viajeId: viaje.id,
    nombre: viaje.nombre || viaje.destino,
    imagen: resolveImage(`${slug(viaje.destino)}.jpg`),
    precioAnterior: Number(viaje.precio_anterior || 0),
  }
}

export async function getViajes(filters = {}, options = {}) {
  const params = new URLSearchParams(filters)
  const query = params.size ? `?${params}` : ''
  const data = await request(`/viajes${query}`, options)
  const items = Array.isArray(data) ? data : []
  return items.map(mapViaje)
}

export async function getDestinationDetail(id, options = {}) {
  const data = await request(`/viajes/${id}`, options)
  return {
    ...data,
    viajeId: data.id,
    imagen: resolveImage(data.imagen_url),
    precioAnterior: Number(data.precio_anterior || data.precio || 0),
  }
}
