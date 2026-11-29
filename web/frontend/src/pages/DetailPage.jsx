import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Layout from '../components/Layout'
import { addToCart } from '../services/carrito'
import { getSession } from '../services/session'
import { getDestinationDetail } from '../services/viajes'

export default function DetailPage() {
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setItem(await getDestinationDetail(id))
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const addItem = async () => {
    if (!getSession().token) {
      navigate('/login', { state: { from: `/destino/${id}` } })
      return
    }
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      await addToCart({ viajeId: item.id, adultos: 1 })
      dispatchEvent(new Event('tat-cart'))
      setMessage('Viaje agregado al carrito.')
    } catch (addError) {
      setMessage(addError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Layout>
      <section className="detail-page">
        {loading && <p className="center">Cargando detalle...</p>}
        {error && (
          <div className="api-error">
            <p>{error}</p>
            <button onClick={load}>Reintentar</button>
          </div>
        )}
        {!loading && !error && !item && (
          <p className="center empty-state">No encontramos este viaje.</p>
        )}
        {item && (
          <>
            <h1>Detalle de Destino: {item.titulo}</h1>
            <div className="detail-grid">
              <img className="detail-image" src={item.imagen} alt={item.nombre} />
              <article className="detail-box">
                <h2>{item.nombre}</h2>
                <p>
                  🏨 <b>Hospedaje</b>
                  <br />
                  {item.hospedaje}
                </p>
                <p>
                  📅 <b>Fechas</b>
                  <br />
                  {item.fechas}
                </p>
                <p>
                  🚌 <b>Transporte</b>
                  <br />
                  {item.transporte}
                </p>
                <p>
                  🎒 <b>Tiempos</b>
                  <br />
                  {item.tiempos}
                </p>
                <p className="special-price">
                  💵 <b>Precio especial</b>
                  <br />
                  <strong>${Number(item.precio).toLocaleString('es-MX')} MXN</strong>
                  <del>${item.precioAnterior.toLocaleString('es-MX')} MXN</del>
                </p>
                <div className="detail-actions">
                  <button className="outline-button" onClick={addItem} disabled={busy}>
                    🛒 {busy ? 'Agregando...' : 'Agregar a Carrito'}
                  </button>
                  <button className="coral-button" onClick={() => navigate('/carrito')}>
                    Ver carrito
                  </button>
                </div>
                {message && <small role="status">{message}</small>}
              </article>
            </div>
          </>
        )}
      </section>
    </Layout>
  )
}
