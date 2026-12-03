import './Notification.css'

export default function Notification({ notification, onClose }) {
  const tipoClases = {
    success: 'notification-success',
    error: 'notification-error',
    info: 'notification-info',
    warning: 'notification-warning'
  }

  return (
    <div className={`notification ${tipoClases[notification.tipo] || 'notification-info'}`}>
      <p>{notification.mensaje}</p>
      <button onClick={onClose} className="close-btn">×</button>
    </div>
  )
}
