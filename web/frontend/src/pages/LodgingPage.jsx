import Layout from '../components/Layout'
import SearchExperience from '../components/SearchExperience'

export default function LodgingPage() {
  return (
    <Layout>
      <section className="hero">
        <h1>ENCUENTRA TU ALOJAMIENTO</h1>
      </section>
      <SearchExperience />
    </Layout>
  )
}
