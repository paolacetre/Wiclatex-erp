import './LoadingSpinner.css'

// compacto: dentro del sistema (no ocupa toda la pantalla, el menú sigue visible)
export default function LoadingSpinner({ compacto = false }) {
  return (
    <div className={`loading-spinner${compacto ? ' loading-spinner--compacto' : ''}`} role="status">
      <div className="spinner"></div>
      <p>Cargando...</p>
    </div>
  )
}
