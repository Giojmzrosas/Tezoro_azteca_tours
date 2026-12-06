import { useCallback, useEffect, useRef, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'
import { getCart } from '../services/carrito'
import { getProfile } from '../services/perfil'
import { clearSession, getSession, saveSession } from '../services/session'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [session, setSession] = useState(getSession())
  const [cartCount, setCartCount] = useState(0)
  const userRef = useRef(null)
  const userButtonRef = useRef(null)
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

  useEffect(() => {
    if (!session.token) return
    const controller = new AbortController()
    const requestedName = getSession().nombre
    getProfile({ signal: controller.signal })
      .then((profile) => {
        if (
          !controller.signal.aborted &&
          profile.nombre &&
          getSession().token === session.token &&
          getSession().nombre === requestedName &&
          profile.nombre !== getSession().nombre
        ) {
          saveSession(session.token, profile.nombre)
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [session.token])

  useEffect(() => {
    const dismiss = (event) => {
      if (event.key === 'Escape' && userOpen) {
        setUserOpen(false)
        userButtonRef.current?.focus()
      } else if (
        event.type === 'pointerdown' &&
        !userRef.current?.contains(event.target)
      ) {
        setUserOpen(false)
      }
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', dismiss)
    }
  }, [userOpen])

  const handleUserKeys = (event) => {
    const options = Array.from(
      userRef.current?.querySelectorAll('[role="menuitem"]') || [],
    )
    const index = options.indexOf(document.activeElement)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!userOpen) {
        setUserOpen(true)
        requestAnimationFrame(() => {
          userRef.current?.querySelector('[role="menuitem"]')?.focus()
        })
      } else {
        const step = event.key === 'ArrowDown' ? 1 : -1
        options[(index + step + options.length) % options.length]?.focus()
      }
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      options[event.key === 'Home' ? 0 : options.length - 1]?.focus()
    }
  }

  const logout = () => {
    clearSession()
    setUserOpen(false)
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="site-header">
      <NavLink to="/" className="brand" aria-label="Tesoro Azteca Tour">
        <img src={logo} alt="TESORO AZTECA TOUR" />
      </NavLink>
      <button
        type="button"
        className="menu-button"
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        aria-controls="site-navigation"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>
      <nav
        id="site-navigation"
        className={open ? 'main-nav open' : 'main-nav'}
        onClick={(event) => {
          if (event.target.closest('a')) setOpen(false)
        }}
      >
        <NavLink to="/">Inicio</NavLink>
        <NavLink to="/viajes">Buscador</NavLink>
        {session.token && <NavLink to="/favoritos">Favoritos</NavLink>}
        {session.token && <NavLink to="/mis-viajes">Mis Viajes</NavLink>}
        {session.token && <NavLink to="/carrito">🛒 Carrito ({cartCount})</NavLink>}
        {session.token ? (
          <div className="user-menu" ref={userRef} onKeyDown={handleUserKeys}>
            <button
              ref={userButtonRef}
              type="button"
              className="user-pill"
              aria-controls="user-options"
              aria-expanded={userOpen}
              aria-haspopup="menu"
              onClick={() => setUserOpen(!userOpen)}
            >
              {session.nombre && <span className="user-name">{session.nombre}</span>}
              <span aria-hidden="true">▾</span>
            </button>
            {userOpen && (
              <div
                id="user-options"
                className="user-options"
                role="menu"
                aria-label="Usuario"
              >
                <NavLink
                  role="menuitem"
                  to="/perfil"
                  onClick={() => {
                    setUserOpen(false)
                    setOpen(false)
                    userButtonRef.current?.focus()
                  }}
                >
                  Perfil
                </NavLink>
                <button type="button" role="menuitem" onClick={logout}>
                  Salir
                </button>
              </div>
            )}
          </div>
        ) : (
          <NavLink className="login-pill" to="/login">
            Iniciar Sesión
          </NavLink>
        )}
      </nav>
    </header>
  )
}
