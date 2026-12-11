import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AuthCard from '../components/auth/AuthCard'
import { restablecerPassword, MIN_PASSWORD } from '../services/authService'
import { textoError } from '../services/apiClient'
import '../components/auth/LoginForm.css'

export default function ResetPasswordPage() {
  const { token } = useParams()
  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [listo, setListo] = useState('')
  const [error, setError] = useState('')

  async function guardar(e) {
    e.preventDefault()
    setError('')
    if (password.length < MIN_PASSWORD) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD} caracteres`)
      return
    }
    if (password !== confirmar) {
      setError('Las contraseñas no coinciden')
      return
    }
    setGuardando(true)
    try {
      const r = await restablecerPassword(token, password)
      setListo(r.message)
    } catch (err) {
      setError(textoError(err, 'No se pudo cambiar la contraseña'))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <AuthCard titulo="Nueva contraseña">
      {listo ? (
        <div className="login-form">
          <p className="form-ok" role="status">{listo}</p>
          <Link to="/login" className="submit-btn" style={{ textAlign: 'center', textDecoration: 'none' }}>
            Iniciar sesión
          </Link>
        </div>
      ) : (
        <form className="login-form" onSubmit={guardar} noValidate>
          {error && (
            <p className="form-error" role="alert">
              {error}{' '}
              {error.includes('venció') && <Link to="/olvide">Solicitar otro enlace</Link>}
            </p>
          )}
          <div className="form-group">
            <label htmlFor="password">Contraseña nueva</label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={guardando}
              placeholder={`Mínimo ${MIN_PASSWORD} caracteres`}
            />
          </div>
          <div className="form-group">
            <label htmlFor="confirmar">Repite la contraseña</label>
            <input
              id="confirmar"
              type="password"
              autoComplete="new-password"
              value={confirmar}
              onChange={(e) => setConfirmar(e.target.value)}
              disabled={guardando}
            />
          </div>
          <button type="submit" className="submit-btn" disabled={guardando}>
            {guardando ? 'Guardando...' : 'Guardar contraseña'}
          </button>
          <Link to="/login" className="form-link">Volver a iniciar sesión</Link>
        </form>
      )}
    </AuthCard>
  )
}
