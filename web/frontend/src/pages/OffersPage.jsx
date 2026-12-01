import Layout from '../components/Layout'
import SearchExperience from '../components/SearchExperience'

export default function OffersPage() {
  return (
    <Layout>
      <section className="hero">
        <h1>OFERTAS PARA TU PRÓXIMA AVENTURA</h1>
      </section>
      <SearchExperience />
    </Layout>
  )
}
