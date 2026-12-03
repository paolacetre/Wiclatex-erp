// App instalable (PWA): registro del service worker y botón "Instalar app".
// Chrome en Android avisa con "beforeinstallprompt" una sola vez al cargar:
// se guarda aquí para mostrar nuestro propio botón cuando el usuario quiera.
let eventoInstalar = null
const oyentes = new Set()
const avisar = () => oyentes.forEach((f) => f())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    eventoInstalar = e
    avisar()
  })
  window.addEventListener('appinstalled', () => {
    eventoInstalar = null
    avisar()
  })
}

export const puedeInstalar = () => Boolean(eventoInstalar)

// true si se abrió desde el ícono de la pantalla de inicio (no desde el navegador)
export const enModoApp = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true

export function alCambiarInstalable(funcion) {
  oyentes.add(funcion)
  return () => oyentes.delete(funcion)
}

export async function instalarApp() {
  if (!eventoInstalar) return false
  eventoInstalar.prompt()
  const { outcome } = await eventoInstalar.userChoice
  eventoInstalar = null
  avisar()
  return outcome === 'accepted'
}

// El service worker solo funciona en https (o en localhost): en http por la red local no se registra
export function registrarServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('No se pudo registrar el service worker:', err))
  })
}
