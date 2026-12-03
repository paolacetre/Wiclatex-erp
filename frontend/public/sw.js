// Service worker de WICLATEX ERP
// - Recibe las notificaciones push y las muestra en el celular.
// - Si no hay internet, muestra una página de "sin conexión" en vez del dinosaurio.
// No guarda la app en caché (para que siempre se vea la última versión publicada).
const VERSION = 'wiclatex-v1'
const PAGINA_OFFLINE = '/offline.html'

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll([PAGINA_OFFLINE, '/icons/icon-192.png'])))
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((c) => c !== VERSION).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return
  event.respondWith(fetch(event.request).catch(() => caches.match(PAGINA_OFFLINE)))
})

self.addEventListener('push', (event) => {
  let datos = {}
  try {
    datos = event.data ? event.data.json() : {}
  } catch {
    datos = { cuerpo: event.data ? event.data.text() : '' }
  }
  event.waitUntil(
    self.registration.showNotification(datos.titulo || 'WICLATEX ERP', {
      body: datos.cuerpo || '',
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-96.png',
      tag: datos.etiqueta || undefined,
      renotify: Boolean(datos.etiqueta),
      vibrate: [200, 100, 200],
      data: { url: datos.url || '/agenda' }
    })
  )
})

// Al tocar la notificación: abre (o enfoca) la app en la pantalla indicada
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const destino = new URL(event.notification.data?.url || '/agenda', self.location.origin).href
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ventanas) => {
      const abierta = ventanas.find((v) => v.url.startsWith(self.location.origin))
      if (abierta) {
        return abierta.focus().then((v) => (v && 'navigate' in v ? v.navigate(destino) : v))
      }
      return self.clients.openWindow(destino)
    })
  )
})
