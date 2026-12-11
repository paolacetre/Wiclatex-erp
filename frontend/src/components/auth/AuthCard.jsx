import { useEffect } from 'react'
import Marca from '../common/Marca'
import { activarAppDelSistema } from '../../services/appMovil'
import '../../pages/LoginPage.css'

// Marco común de las pantallas de acceso al sistema: login, olvidé mi contraseña y restablecer
export default function AuthCard({ titulo, children }) {
  useEffect(() => {
    activarAppDelSistema()
  }, [])

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-marca">
          <Marca vertical lema />
        </div>
        <div className="login-card">
          {titulo && <h1 className="login-titulo">{titulo}</h1>}
          {children}
        </div>
        {/* El sistema va aparte de la página web: aquí no hay enlaces hacia ella */}
        <p className="login-pie">Acceso solo para el administrador y los usuarios autorizados.</p>
      </div>
    </div>
  )
}
