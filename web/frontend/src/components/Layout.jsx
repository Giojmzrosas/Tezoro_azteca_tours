import Header from './Navbar'
import Footer from './Footer'

export default function Layout({ children, footer = true }) {
  return (
    <div className="app-shell">
      <Header />
      <main>{children}</main>
      {footer && <Footer />}
    </div>
  )
}
