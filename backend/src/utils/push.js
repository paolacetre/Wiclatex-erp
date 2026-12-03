// Notificaciones push al celular (Web Push con claves VAPID)
const webpush = require('web-push')
const SuscripcionPush = require('../models/SuscripcionPush')
const User = require('../models/User')

let listo = null

function pushConfigurado() {
  if (listo !== null) return listo
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return (listo = false)
  try {
    webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:wilclatex@gmail.com', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)
    listo = true
  } catch (error) {
    console.error(`⚠ Claves VAPID inválidas: ${error.message}`)
    listo = false
  }
  return listo
}

const clavePublica = () => (pushConfigurado() ? process.env.VAPID_PUBLIC_KEY : null)

// payload: { titulo, cuerpo, url, etiqueta }
async function enviarA(suscripciones, payload) {
  if (!pushConfigurado() || !suscripciones.length) return { enviados: 0, fallidos: 0, eliminados: 0 }
  const datos = JSON.stringify(payload)
  let enviados = 0
  let fallidos = 0
  let eliminados = 0

  await Promise.all(
    suscripciones.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, datos, { TTL: 12 * 60 * 60, urgency: 'high' })
        enviados++
        await SuscripcionPush.updateOne({ _id: s._id }, { ultimo_envio: new Date() })
      } catch (error) {
        // 404/410: el celular desinstaló la app o revocó el permiso → la suscripción ya no sirve
        if (error.statusCode === 404 || error.statusCode === 410) {
          await SuscripcionPush.deleteOne({ _id: s._id })
          eliminados++
        } else {
          fallidos++
          console.error(`⚠ Push no enviado (${error.statusCode || error.code || 'error'}): ${error.body || error.message}`)
        }
      }
    })
  )
  return { enviados, fallidos, eliminados }
}

// Todos los dispositivos de usuarios activos (hoy el dueño; mañana también el personal)
async function enviarATodos(payload) {
  const activos = await User.find({ estado: true }).distinct('_id')
  const suscripciones = await SuscripcionPush.find({ usuario: { $in: activos } }).lean()
  return enviarA(suscripciones, payload)
}

// Solo a ciertos roles (p. ej. las solicitudes de la web: Administrador y Representante)
async function enviarARoles(roles, payload) {
  const usuarios = await User.find({ estado: true, rol: { $in: roles } }).distinct('_id')
  const suscripciones = await SuscripcionPush.find({ usuario: { $in: usuarios } }).lean()
  return enviarA(suscripciones, payload)
}

async function enviarAUsuario(usuarioId, payload) {
  const suscripciones = await SuscripcionPush.find({ usuario: usuarioId }).lean()
  return enviarA(suscripciones, payload)
}

module.exports = { pushConfigurado, clavePublica, enviarATodos, enviarARoles, enviarAUsuario }
