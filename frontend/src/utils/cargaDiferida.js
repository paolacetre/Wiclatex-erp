import { lazy } from 'react'

const CLAVE = 'wx-recarga-por-version'

// Descarga una pantalla solo cuando se abre (así los clientes de la web no bajan el sistema interno).
// Si la descarga falla porque se publicó una versión nueva y la pestaña abierta pide archivos de la
// anterior (que ya no existen), recarga la página una vez para traer la versión nueva.
export function diferida(importar) {
  return lazy(() =>
    importar().catch((error) => {
      const ultima = Number(sessionStorage.getItem(CLAVE) || 0)
      if (Date.now() - ultima > 10000) {
        sessionStorage.setItem(CLAVE, String(Date.now()))
        window.location.reload()
        return new Promise(() => {}) // sigue "cargando" mientras la página se recarga
      }
      throw error
    })
  )
}
