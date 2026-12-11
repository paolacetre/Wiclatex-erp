import { useState, useCallback } from 'react'
import { AppContext } from './contextos'

export function AppProvider({ children }) {
  const [notificaciones, setNotificaciones] = useState([])
  const [cargandoGlobal, setCargandoGlobal] = useState(false)

  const agregarNotificacion = useCallback((mensaje, tipo = 'info', duracion = 3000) => {
    const id = Date.now()
    const notificacion = { id, mensaje, tipo }
    
    setNotificaciones(prev => [...prev, notificacion])
    
    if (duracion > 0) {
      setTimeout(() => {
        setNotificaciones(prev => prev.filter(n => n.id !== id))
      }, duracion)
    }
    
    return id
  }, [])

  const removerNotificacion = useCallback((id) => {
    setNotificaciones(prev => prev.filter(n => n.id !== id))
  }, [])

  return (
    <AppContext.Provider value={{
      notificaciones,
      agregarNotificacion,
      removerNotificacion,
      cargandoGlobal,
      setCargandoGlobal
    }}>
      {children}
    </AppContext.Provider>
  )
}
