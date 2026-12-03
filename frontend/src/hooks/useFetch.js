import { useState, useCallback } from 'react'
import { useApp } from './useApp'

export function useFetch(fetchFn) {
  const [datos, setDatos] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(null)
  const { agregarNotificacion } = useApp()

  const ejecutar = useCallback(async (...args) => {
    setCargando(true)
    setError(null)
    try {
      const resultado = await fetchFn(...args)
      setDatos(resultado)
      return resultado
    } catch (err) {
      const mensaje = err.message || 'Error al obtener datos'
      setError(mensaje)
      agregarNotificacion(mensaje, 'error')
      return null
    } finally {
      setCargando(false)
    }
  }, [fetchFn, agregarNotificacion])

  return { datos, cargando, error, ejecutar }
}
