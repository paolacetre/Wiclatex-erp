import { useCallback, useEffect, useState } from 'react'
import { activarPush, desactivarPush, estadoPush, probarPush } from '../services/notificacionesPush'
import { textoError } from '../services/apiClient'
import { useApp } from './useApp'

// Estado y acciones de las notificaciones push en este dispositivo
export function useNotificacionesPush() {
  const { agregarNotificacion } = useApp()
  const [estado, setEstado] = useState('cargando')
  const [ocupado, setOcupado] = useState(false)

  const recargar = useCallback(() => {
    estadoPush()
      .then(setEstado)
      .catch(() => setEstado('no-soportado'))
  }, [])

  useEffect(() => {
    recargar()
  }, [recargar])

  const ejecutar = useCallback(
    async (accion, exito) => {
      setOcupado(true)
      try {
        const r = await accion()
        agregarNotificacion(r?.message || exito, 'success')
      } catch (err) {
        agregarNotificacion(textoError(err, err.message || 'No se pudo completar la acción'), 'error', 9000)
      } finally {
        setOcupado(false)
        recargar()
      }
    },
    [agregarNotificacion, recargar]
  )

  return {
    estado,
    ocupado,
    activar: () => ejecutar(activarPush, 'Notificaciones activadas en este dispositivo'),
    desactivar: () => ejecutar(desactivarPush, 'Notificaciones desactivadas en este dispositivo'),
    probar: () => ejecutar(probarPush, 'Notificación de prueba enviada')
  }
}
