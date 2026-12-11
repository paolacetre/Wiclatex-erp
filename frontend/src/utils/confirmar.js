// Confirmación con el estilo del sistema, en lugar de window.confirm (cuadro gris del navegador).
// Uso: if (!(await confirmar('¿Eliminar este registro?', { aceptar: 'Eliminar', peligro: true }))) return
import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import DialogoConfirmar from '../components/common/DialogoConfirmar'

export function confirmar(mensaje, { titulo = 'Confirmar', aceptar = 'Aceptar', cancelar = 'Cancelar', peligro = false } = {}) {
  return new Promise((resolver) => {
    const contenedor = document.createElement('div')
    document.body.appendChild(contenedor)
    const raiz = createRoot(contenedor)
    const enfoqueAnterior = document.activeElement
    let respondido = false

    const alResponder = (respuesta) => {
      if (respondido) return
      respondido = true
      raiz.unmount()
      contenedor.remove()
      enfoqueAnterior?.focus?.()
      resolver(respuesta)
    }

    raiz.render(createElement(DialogoConfirmar, { titulo, mensaje, aceptar, cancelar, peligro, alResponder }))
  })
}
