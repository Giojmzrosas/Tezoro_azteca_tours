import { useCallback, useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import { getCart } from '../services/carrito'
import { clearSession, getSession } from '../services/session'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState(getSession())
  const [cartCount, setCartCount] = useState(0)
  const navigate = useNavigate()

  const updateCart = useCallback(async () => {
    if (!getSession().token) {
      setCartCount(0)
      return
    }
    try {
      const cart = await getCart()
      setCartCount(cart.items.reduce((total, item) => total + item.adultos, 0))
    } catch {
      setCartCount(0)
    }
  }, [])

  useEffect(() => {
    const updateSession = () => {
      setSession(getSession())
      updateCart()
    }
    updateCart()
    addEventListener('storage', updateSession)
    addEventListener('tat-session', updateSession)
    addEventListener('tat-cart', updateCart)
    return () => {
      removeEventListener('storage', updateSession)
      removeEventListener('tat-session', updateSession)
      removeEventListener('tat-cart', updateCart)
    }
  }, [updateCart])

  const logout = () => {
    clearSession()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="site-header">
      <NavLink to="/" className="brand" aria-label="Tesoro Azteca Tour">
        <img src={logo} alt="TESORO AZTECA TOUR" />
      </NavLink>
      <button
        className="menu-button"
        aria-label="Abrir menú"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>
      <nav className={open ? 'main-nav open' : 'main-nav'} onClick={() => setOpen(false)}>
        <NavLink to="/">Inicio</NavLink>
        <NavLink to="/viajes">Viajes</NavLink>
        {session.token && <NavLink to="/favoritos">Favoritos</NavLink>}
        {session.token && <NavLink to="/mis-viajes">Mis Viajes</NavLink>}
        {session.token && <NavLink to="/carrito">🛒 Carrito ({cartCount})</NavLink>}
        {session.token ? (
          <button className="user-pill" onClick={logout}>
            Salir · {session.nombre}
          </button>
        ) : (
          <NavLink className="login-pill" to="/login">
            Iniciar Sesión
          </NavLink>
        )}
      </nav>
    </header>
  )
}
