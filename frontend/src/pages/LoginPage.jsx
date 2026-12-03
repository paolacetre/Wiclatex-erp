import { Navigate } from 'react-router-dom'
import LoginForm from '../components/auth/LoginForm'
import AuthCard from '../components/auth/AuthCard'
import { useAuth } from '../hooks/useAuth'

export default function LoginPage() {
  const { autenticado } = useAuth()
  if (autenticado) return <Navigate to="/dashboard" replace />

  return (
    <AuthCard titulo="Iniciar sesión">
      <LoginForm />
    </AuthCard>
  )
}
