import { request } from './api'

export function createPayment(carritoId, paymentToken) {
  return request('/pagos', {
    method: 'POST',
    body: {
      carrito_id: carritoId,
      payment_token: paymentToken,
    },
  })
}

export function getPayment(id) {
  return request(`/pagos/${id}`)
}
