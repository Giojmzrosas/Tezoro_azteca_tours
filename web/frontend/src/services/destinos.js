import { request } from './api'
import { resolveImage } from './imagenes'

export async function getHomeDestinations() {
  const data = await request('/destinos-destacados')
  return data.map((item) => ({
    ...item,
    imagen: resolveImage(item.imagen_url),
  }))
}
