// Notificaciones push en este dispositivo (celular o navegador del PC)
import apiClient from './apiClient'

export const pushSoportado = () =>
  typeof window !== 'undefined' &&
  window.isSecureContext &&
  'serviceWorker' in navigator &&
  'PushManager' in window &&
  'Notification' in window

// La clave pública VAPID viene en base64url; el navegador la necesita como bytes
function claveABytes(base64) {
  const relleno = '='.repeat((4 - (base64.length % 4)) % 4)
  const crudo = atob((base64 + relleno).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(crudo, (c) => c.charCodeAt(0))
}

function describirDispositivo() {
  const ua = navigator.userAgent
  const sistema = /Android/i.test(ua) ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iPhone' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'Mac' : 'Otro'
  const navegador = /SamsungBrowser/i.test(ua) ? 'Samsung Internet' : /Edg\//i.test(ua) ? 'Edge' : /Firefox/i.test(ua) ? 'Firefox' : /Chrome/i.test(ua) ? 'Chrome' : /Safari/i.test(ua) ? 'Safari' : 'Navegador'
  return `${sistema} · ${navegador}`
}

async function registro() {
  return navigator.serviceWorker.ready
}

// 'no-soportado' | 'bloqueado' | 'inactivo' | 'activo'
export async function estadoPush() {
  if (!pushSoportado()) return 'no-soportado'
  if (Notification.permission === 'denied') return 'bloqueado'
  const reg = await navigator.serviceWorker.getRegistration()
  const sub = reg ? await reg.pushManager.getSubscription() : null
  if (!sub || Notification.permission !== 'granted') return 'inactivo'
  // El navegador puede tener una suscripción que el servidor no conoce para ESTE usuario
  // (otra persona inició sesión antes en este celular, o se borró): entonces hay que reactivar
  const mios = await apiClient.get('/push/dispositivos').catch(() => null)
  if (mios && !mios.some((d) => d.endpoint === sub.endpoint)) return 'inactivo'
  return 'activo'
}

export async function activarPush() {
  if (!pushSoportado()) throw new Error('Este navegador no permite notificaciones aquí')
  const permiso = await Notification.requestPermission()
  if (permiso !== 'granted') {
    throw new Error(
      permiso === 'denied'
        ? 'Las notificaciones están bloqueadas. Actívalas en los permisos del sitio (candado junto a la dirección) y vuelve a intentarlo.'
        : 'No se dio permiso para mostrar notificaciones'
    )
  }
  const { configurado, clave } = await apiClient.get('/push/clave')
  if (!configurado || !clave) throw new Error('El servidor todavía no tiene configuradas las notificaciones push')

  const reg = await registro()
  let sub = await reg.pushManager.getSubscription()
  if (!sub) {
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: claveABytes(clave) })
  }
  await apiClient.post('/push/suscribir', { suscripcion: sub.toJSON(), dispositivo: describirDispositivo() })
}

export async function desactivarPush() {
  if (!pushSoportado()) return
  const reg = await navigator.serviceWorker.getRegistration()
  const sub = reg ? await reg.pushManager.getSubscription() : null
  if (!sub) return
  await apiClient.post('/push/desuscribir', { endpoint: sub.endpoint }).catch(() => {})
  await sub.unsubscribe()
}

export const probarPush = () => apiClient.post('/push/probar')
