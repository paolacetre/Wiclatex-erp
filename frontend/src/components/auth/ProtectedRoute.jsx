import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import LoadingSpinner from '../common/LoadingSpinner'

export default function ProtectedRoute() {
  const { autenticado, cargando } = useAuth()

  if (cargando) {
    return <LoadingSpinner />
  }

  return autenticado ? <Outlet /> : <Navigate to="/login" replace />
}
