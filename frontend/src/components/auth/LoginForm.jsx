import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useApp } from '../../hooks/useApp'
import { enModoApp } from '../../services/appMovil'
import './LoginForm.css'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login, cargando } = useAuth()
  const { agregarNotificacion } = useApp()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('Por favor completa todos los campos')
      return
    }

    const resultado = await login(email, password)

    if (resultado.success) {
      agregarNotificacion('¡Bienvenido!', 'success')
      // Desde la app instalada en el celular se entra directo a la Agenda
      navigate(enModoApp() ? '/agenda' : '/dashboard')
    } else {
      setError(resultado.error)
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={cargando}
          placeholder="tu@email.com"
        />
      </div>

      <div className="form-group">
        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={cargando}
          placeholder="••••••••"
        />
      </div>

      <button type="submit" disabled={cargando} className="submit-btn">
        {cargando ? 'Iniciando sesión...' : 'Iniciar sesión'}
      </button>

      <Link to="/olvide" className="form-link">¿Olvidaste tu contraseña?</Link>
    </form>
  )
}
