import { Link } from 'react-router-dom'
import Marca from '../common/Marca'
import '../../pages/LoginPage.css'

// Marco común de las pantallas públicas: login, olvidé mi contraseña y restablecer
export default function AuthCard({ titulo, children }) {
  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-marca">
          <Marca lema />
        </div>
        <div className="login-card">
          {titulo && <h1 className="login-titulo">{titulo}</h1>}
          {children}
        </div>
        <p className="login-pie">
          <Link to="/">← Volver a la página web</Link> · <Link to="/catalogo">Ver catálogo</Link>
        </p>
      </div>
    </div>
  )
}
