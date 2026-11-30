import { Link } from 'react-router-dom'
import Layout from '../components/Layout'

export default function NotFoundPage() {
  return (
    <Layout>
      <section className="not-found-page">
        <h1>No encontrado</h1>
        <p>No pudimos encontrar la página o el viaje solicitado.</p>
        <Link className="outline-button" to="/">
          Volver al inicio
        </Link>
      </section>
    </Layout>
  )
}
