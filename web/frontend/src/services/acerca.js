import { request } from './api'

export function getAboutContent() {
  return request('/acerca')
}
