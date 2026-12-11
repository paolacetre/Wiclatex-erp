import { useEffect, useRef } from 'react'

// Ventanas abiertas que se cierran con Escape; la última es la que está encima.
// Así, con una ventana sobre otra (p. ej. "Enviar por correo" dentro de "Crear cotización"),
// Escape cierra solo la de encima.
const pila = []

function alPresionarTecla(e) {
  if (e.key !== 'Escape' || e.defaultPrevented || !pila.length) return
  pila[pila.length - 1].current()
}

// Cierra una ventana (modal) con la tecla Escape mientras "activo" sea verdadero
export function useTeclaEscape(activo, alPresionar) {
  const accion = useRef(alPresionar)
  useEffect(() => {
    accion.current = alPresionar
  })

  useEffect(() => {
    if (!activo) return undefined
    const entrada = { current: () => accion.current() }
    pila.push(entrada)
    if (pila.length === 1) document.addEventListener('keydown', alPresionarTecla)
    return () => {
      pila.splice(pila.indexOf(entrada), 1)
      if (!pila.length) document.removeEventListener('keydown', alPresionarTecla)
    }
  }, [activo])
}
