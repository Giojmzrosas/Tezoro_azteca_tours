import { useCallback, useEffect, useRef, useState } from 'react'
import Layout from '../components/Layout'
import Icono from '../components/Icono'
import { isAbortError } from '../services/api'
import { changePassword, getProfile, updateProfile } from '../services/perfil'
import { saveSession, getSession } from '../services/session'
import { obtenerTema, aplicarTema, alternarTema } from '../services/tema'
import './ProfilePage.css'

const tabs = [
  { id: 'datos', label: 'Datos personales', icon: 'guia' },
  { id: 'seguridad', label: 'Seguridad', icon: 'shield' },
  { id: 'apariencia', label: 'Apariencia', icon: 'actividades' },
]

function tabFromHash() {
  const id = window.location.hash.slice(1)
  return tabs.some((tab) => tab.id === id) ? id : 'datos'
}

export default function ProfilePage() {
  const [profile, setProfile] = useState({ nombre: '', email: '' })
  const [password, setPassword] = useState({ actual: '', nueva: '', confirmar: '' })
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [profileMessage, setProfileMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [profileBusy, setProfileBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [showPasswords, setShowPasswords] = useState(false)
  const [retry, setRetry] = useState(0)
  const [activeTab, setActiveTab] = useState(tabFromHash)
  const [theme, setTheme] = useState(obtenerTema)
  const tabRefs = useRef({})

  useEffect(() => {
    const syncHash = () => setActiveTab(tabFromHash())
    window.addEventListener('hashchange', syncHash)
    window.addEventListener('popstate', syncHash)
    return () => {
      window.removeEventListener('hashchange', syncHash)
      window.removeEventListener('popstate', syncHash)
    }
  }, [])

  useEffect(() => {
    setTheme(aplicarTema(obtenerTema()))
  }, [])

  const selectTab = (id) => {
    setActiveTab(id)
    if (id === 'apariencia') setTheme(obtenerTema())
    if (window.location.hash !== `#${id}`) {
      window.history.pushState(null, '', `#${id}`)
    }
  }

  const handleTabKeyDown = (event) => {
    const index = tabs.findIndex((tab) => tab.id === activeTab)
    let next
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    selectTab(tabs[next].id)
    tabRefs.current[tabs[next].id]?.focus()
  }

  const toggleTheme = () => {
    setTheme(alternarTema())
  }

  const load = useCallback(async (signal) => {
    setLoading(true)
    setLoadError('')
    try {
      const data = await getProfile({ signal })
      if (!signal.aborted) setProfile({ nombre: data.nombre, email: data.email })
    } catch (error) {
      if (!isAbortError(error) && !signal.aborted) setLoadError(error.message)
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [load, retry])

  const save = async (event) => {
    event.preventDefault()
    if (profileBusy) return
    const nombre = profile.nombre.trim()
    const email = profile.email.trim()
    setProfileError('')
    setProfileMessage('')
    if (!nombre || nombre.length > 100 || !email || email.length > 100) {
      setProfileError(
        'El nombre y el email son obligatorios y deben tener máximo 100 caracteres.',
      )
      return
    }
    setProfileBusy(true)
    const token = getSession().token
    try {
      const data = await updateProfile({ nombre, email })
      if (token && getSession().token === token) {
        setProfile({ nombre: data.nombre, email: data.email })
        saveSession(token, data.nombre)
        setProfileMessage('Perfil actualizado correctamente.')
      }
    } catch (error) {
      setProfileError(error.message)
    } finally {
      setProfileBusy(false)
    }
  }

  const savePassword = async (event) => {
    event.preventDefault()
    if (passwordBusy) return
    setPasswordError('')
    setPasswordMessage('')
    if (password.nueva.length < 8 || password.nueva.length > 72) {
      setPasswordError('La contraseña nueva debe tener entre 8 y 72 caracteres.')
      return
    }
    if (password.nueva !== password.confirmar) {
      setPasswordError('Las contraseñas nuevas no coinciden.')
      return
    }
    if (password.nueva === password.actual) {
      setPasswordError('La contrasena nueva debe ser distinta')
      return
    }
    setPasswordBusy(true)
    try {
      await changePassword(password.actual, password.nueva)
      setPassword({ actual: '', nueva: '', confirmar: '' })
      setPasswordMessage('Contraseña actualizada correctamente.')
    } catch (error) {
      setPasswordError(error.message)
    } finally {
      setPasswordBusy(false)
    }
  }

  return (
    <Layout>
      <section className="profile-page">
        <header className="profile-hero">
          <div className="profile-avatar" aria-hidden="true">
            {(profile.nombre || getSession().nombre || 'V')
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((parte) => parte.charAt(0))
              .join('')
              .toLocaleUpperCase()}
          </div>
          <div className="profile-hero-copy">
            <span className="profile-eyebrow">MI CUENTA</span>
            <h1>{profile.nombre || getSession().nombre || 'Mi perfil'}</h1>
            {!loading && !loadError && <p>{profile.email}</p>}
            <p>Administra tus datos, seguridad y preferencias.</p>
          </div>
        </header>
        {loading && <p role="status">Cargando perfil...</p>}
        {loadError && (
          <div className="api-error" role="alert">
            <p>{loadError}</p>
            <button type="button" onClick={() => setRetry((count) => count + 1)}>
              Reintentar
            </button>
          </div>
        )}
        {!loading && !loadError && (
          <div className="profile-grid">
            <nav className="profile-nav" aria-label="Secciones del perfil">
              <div
                className="profile-tabs"
                role="tablist"
                aria-label="Configuración de la cuenta"
                onKeyDown={handleTabKeyDown}
              >
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    ref={(node) => {
                      tabRefs.current[tab.id] = node
                    }}
                    type="button"
                    role="tab"
                    id={`profile-tab-${tab.id}`}
                    aria-controls={`profile-panel-${tab.id}`}
                    aria-selected={activeTab === tab.id}
                    tabIndex={activeTab === tab.id ? 0 : -1}
                    className={`profile-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                    onClick={() => selectTab(tab.id)}
                  >
                    <Icono name={tab.icon} className="profile-tab-icon" />
                    <span>{tab.label}</span>
                    <span className="profile-tab-chevron" aria-hidden="true">
                      ›
                    </span>
                  </button>
                ))}
              </div>
            </nav>
            <div className="profile-content">
              <div
                id="profile-panel-datos"
                role="tabpanel"
                aria-labelledby="profile-tab-datos"
                hidden={activeTab !== 'datos'}
                tabIndex={0}
              >
                <form className="profile-card" onSubmit={save}>
                  <div className="profile-section-heading">
                    <span className="profile-section-icon">
                      <Icono name="guia" />
                    </span>
                    <div>
                      <h2>Datos personales</h2>
                      <p>Tu información de contacto para tus próximas aventuras.</p>
                    </div>
                  </div>
                  <label htmlFor="profile-name">Nombre</label>
                  <input
                    id="profile-name"
                    required
                    maxLength="100"
                    autoComplete="name"
                    value={profile.nombre}
                    onChange={(event) =>
                      setProfile({ ...profile, nombre: event.target.value })
                    }
                  />
                  <label htmlFor="profile-email">Email</label>
                  <input
                    id="profile-email"
                    type="email"
                    required
                    maxLength="100"
                    autoComplete="email"
                    value={profile.email}
                    onChange={(event) =>
                      setProfile({ ...profile, email: event.target.value })
                    }
                  />
                  {profileError && (
                    <p className="form-error" role="alert">
                      {profileError}
                    </p>
                  )}
                  {profileMessage && (
                    <p className="profile-success" role="status">
                      {profileMessage}
                    </p>
                  )}
                  <button className="coral-button" disabled={profileBusy}>
                    {profileBusy ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </form>
              </div>
              <div
                id="profile-panel-seguridad"
                role="tabpanel"
                aria-labelledby="profile-tab-seguridad"
                hidden={activeTab !== 'seguridad'}
                tabIndex={0}
              >
                <form className="profile-card" onSubmit={savePassword}>
                  <div className="profile-section-heading">
                    <span className="profile-section-icon">
                      <Icono name="shield" />
                    </span>
                    <div>
                      <h2>Seguridad</h2>
                      <p>Protege tu cuenta actualizando tu contraseña.</p>
                    </div>
                  </div>
                  <h3>Cambiar contraseña</h3>
                  <label htmlFor="password-current">Contraseña actual</label>
                  <input
                    id="password-current"
                    type={showPasswords ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password.actual}
                    onChange={(event) =>
                      setPassword({ ...password, actual: event.target.value })
                    }
                  />
                  <label htmlFor="password-new">Contraseña nueva</label>
                  <input
                    id="password-new"
                    type={showPasswords ? 'text' : 'password'}
                    required
                    minLength="8"
                    maxLength="72"
                    autoComplete="new-password"
                    value={password.nueva}
                    onChange={(event) =>
                      setPassword({ ...password, nueva: event.target.value })
                    }
                  />
                  <label htmlFor="password-confirm">Confirmar contraseña nueva</label>
                  <input
                    id="password-confirm"
                    type={showPasswords ? 'text' : 'password'}
                    required
                    minLength="8"
                    maxLength="72"
                    autoComplete="new-password"
                    value={password.confirmar}
                    onChange={(event) =>
                      setPassword({ ...password, confirmar: event.target.value })
                    }
                  />
                  <button
                    type="button"
                    className="outline-button profile-toggle"
                    aria-pressed={showPasswords}
                    onClick={() => setShowPasswords((shown) => !shown)}
                  >
                    {showPasswords ? 'Ocultar contraseñas' : 'Mostrar contraseñas'}
                  </button>
                  {passwordError && (
                    <p className="form-error" role="alert">
                      {passwordError}
                    </p>
                  )}
                  {passwordMessage && (
                    <p className="profile-success" role="status">
                      {passwordMessage}
                    </p>
                  )}
                  <button className="coral-button" disabled={passwordBusy}>
                    {passwordBusy ? 'Guardando...' : 'Cambiar contraseña'}
                  </button>
                </form>
              </div>
              <div
                id="profile-panel-apariencia"
                role="tabpanel"
                aria-labelledby="profile-tab-apariencia"
                hidden={activeTab !== 'apariencia'}
                tabIndex={0}
              >
                <div className="profile-card">
                  <div className="profile-section-heading">
                    <span className="profile-section-icon">
                      <Icono name="actividades" />
                    </span>
                    <div>
                      <h2>Apariencia</h2>
                      <p>Elige cómo quieres ver Tezoro Azteca Tours.</p>
                    </div>
                  </div>
                  <div className="profile-preference">
                    <div>
                      <h3>Modo oscuro</h3>
                      <p>Una vista más cómoda cuando hay poca luz.</p>
                      <span role="status">
                        {theme === 'oscuro' ? 'Activado' : 'Desactivado'}
                      </span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      className="profile-switch"
                      aria-checked={theme === 'oscuro'}
                      aria-label="Modo oscuro"
                      onClick={toggleTheme}
                    >
                      <span className="profile-switch-thumb" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
    </Layout>
  )
}
