import { createContext, useState, useCallback } from 'react'
import * as authService from '../services/authService'
import { textoError } from '../services/apiClient'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    const stored = localStorage.getItem('usuario')
    return stored ? JSON.parse(stored) : null
  })
  
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)

  const login = useCallback(async (email, password) => {
    setCargando(true)
    setError(null)
    try {
      const { usuario: usuarioData, token: nuevoToken } = await authService.login(email, password)
      setUsuario(usuarioData)
      setToken(nuevoToken)
      localStorage.setItem('usuario', JSON.stringify(usuarioData))
      localStorage.setItem('token', nuevoToken)
      return { success: true }
    } catch (err) {
      const mensaje = textoError(err, 'Error al iniciar sesión')
      setError(mensaje)
      return { success: false, error: mensaje }
    } finally {
      setCargando(false)
    }
  }, [])

  const registro = useCallback(async (nombre, email, password) => {
    setCargando(true)
    setError(null)
    try {
      const { usuario: usuarioData, token: nuevoToken } = await authService.registro(nombre, email, password)
      setUsuario(usuarioData)
      setToken(nuevoToken)
      localStorage.setItem('usuario', JSON.stringify(usuarioData))
      localStorage.setItem('token', nuevoToken)
      return { success: true }
    } catch (err) {
      const mensaje = textoError(err, 'Error al registrarse')
      setError(mensaje)
      return { success: false, error: mensaje }
    } finally {
      setCargando(false)
    }
  }, [])

  // Tras editar "Mi perfil": refleja el nuevo nombre/email en toda la app sin volver a iniciar sesión
  const actualizarUsuario = useCallback((datos) => {
    setUsuario((actual) => {
      const nuevo = { ...actual, ...datos }
      localStorage.setItem('usuario', JSON.stringify(nuevo))
      return nuevo
    })
  }, [])

  const logout = useCallback(() => {
    setUsuario(null)
    setToken(null)
    localStorage.removeItem('usuario')
    localStorage.removeItem('token')
  }, [])

  return (
    <AuthContext.Provider value={{
      usuario,
      token,
      cargando,
      error,
      login,
      registro,
      actualizarUsuario,
      logout,
      autenticado: !!token
    }}>
      {children}
    </AuthContext.Provider>
  )
}
