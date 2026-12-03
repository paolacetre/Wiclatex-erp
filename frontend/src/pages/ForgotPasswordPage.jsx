import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthCard from '../components/auth/AuthCard'
import { solicitarRecuperacion } from '../services/authService'
import { textoError } from '../services/apiClient'
import '../components/auth/LoginForm.css'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  async function enviar(e) {
    e.preventDefault()
    setError('')
    if (!email.includes('@')) {
      setError('Ingresa un email válido')
      return
    }
    setEnviando(true)
    try {
      const r = await solicitarRecuperacion(email)
      setMensaje(r.message)
    } catch (err) {
      setError(textoError(err, 'No se pudo enviar la solicitud'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <AuthCard titulo="Recuperar contraseña">
      {mensaje ? (
        <div className="login-form">
          <p className="form-ok" role="status">{mensaje}</p>
          <p className="form-ayuda">
            Revisa también la carpeta de spam. El enlace vence en 1 hora.
          </p>
          <Link to="/login" className="form-link">Volver a iniciar sesión</Link>
        </div>
      ) : (
        <form className="login-form" onSubmit={enviar} noValidate>
          <p className="form-ayuda">
            Escribe el email de tu cuenta y te enviaremos un enlace para crear una contraseña nueva.
          </p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={enviando}
              placeholder="tu@email.com"
            />
          </div>
          <button type="submit" className="submit-btn" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar enlace'}
          </button>
          <Link to="/login" className="form-link">Volver a iniciar sesión</Link>
        </form>
      )}
    </AuthCard>
  )
}
