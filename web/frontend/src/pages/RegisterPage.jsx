import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registro } from '../services/auth'

export default function RegisterPage() {
  const [form, setForm] = useState({ nombre: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await registro({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card register-card">
        <form onSubmit={submit}>
          <h2>Crea tu cuenta</h2>
          <label>
            <span>👤</span>
            <input
              required
              minLength="2"
              placeholder="Nombre"
              value={form.nombre}
              onChange={(event) => setForm({ ...form, nombre: event.target.value })}
            />
          </label>
          <label>
            <span>✉</span>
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
              autoComplete="new-password"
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
            {busy ? 'Registrando...' : 'Registrarme'}
          </button>
        </form>
        <section className="auth-color">
          <div className="auth-symbol">✦</div>
          <h1>Únete al viaje</h1>
          <blockquote>Tu próxima aventura comienza aquí.</blockquote>
          <Link to="/login" className="yellow-button">
            Ya tengo cuenta
          </Link>
        </section>
      </div>
    </main>
  )
}
