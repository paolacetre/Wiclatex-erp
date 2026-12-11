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
function registrarServiceWorker() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return
  const registrar = () =>
    navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('No se pudo registrar el service worker:', err))
  if (document.readyState === 'complete') registrar()
  else window.addEventListener('load', registrar, { once: true })
}

function agregarEnHead(etiqueta, atributos) {
  const selector = Object.entries(atributos).map(([k, v]) => `[${k}="${v}"]`).join('')
  if (document.head.querySelector(`${etiqueta}${selector}`)) return
  const el = document.createElement(etiqueta)
  Object.entries(atributos).forEach(([k, v]) => el.setAttribute(k, v))
  document.head.appendChild(el)
}

// La página web pública va separada del sistema: solo las pantallas del sistema (login y
// páginas internas) enlazan el manifiesto de la app, registran el service worker (recordatorios
// y página sin conexión) y piden a los buscadores no indexarlas. Así un visitante de la web
// no ve "Instalar WICLATEX ERP" en Chrome ni encuentra el sistema en Google.
let appDelSistemaActiva = false
export function activarAppDelSistema() {
  if (appDelSistemaActiva) return
  appDelSistemaActiva = true
  agregarEnHead('link', { rel: 'manifest', href: '/manifest.webmanifest' })
  agregarEnHead('meta', { name: 'robots', content: 'noindex, nofollow' })
  registrarServiceWorker()
}
