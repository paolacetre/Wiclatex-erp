import { useApp } from '../../hooks/useApp'
import Notification from './Notification'
import './NotificationContainer.css'

export default function NotificationContainer() {
  const { notificaciones, removerNotificacion } = useApp()

  return (
    <div className="notification-container">
      {notificaciones.map(notif => (
        <Notification
          key={notif.id}
          notification={notif}
          onClose={() => removerNotificacion(notif.id)}
        />
      ))}
    </div>
  )
}
