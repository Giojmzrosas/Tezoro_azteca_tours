import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../services/auth'
import { consumeReturnPath } from '../services/session'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()

  const submit = async (event) => {
    event.preventDefault()
    if (busy) {
      return
    }
    setBusy(true)
    setError('')
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      })
      const returnPath = location.state?.from || consumeReturnPath() || '/'
      navigate(returnPath, { replace: true })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card login-card">
        <section className="auth-color">
          <div className="auth-symbol">✱</div>
          <h1>Inicio de Sesión</h1>
          <blockquote>
            "El mundo es demasiado grande como para quedarse en un solo lugar."
          </blockquote>
          <Link to="/registro" className="yellow-button">
            Registrarse
          </Link>
        </section>
        <form onSubmit={submit}>
          <h2>Bienvenido, Viajero</h2>
          <label>
            <span>👤</span>
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="usuario@gmail.com"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>
            <span>🔒</span>
            <input
              type="password"
              required
              minLength="6"
              autoComplete="current-password"
              placeholder="Contraseña"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <button className="outline-submit" disabled={busy}>
            {busy ? 'Ingresando...' : 'Confirmar'}
          </button>
        </form>
      </div>
    </main>
  )
}
