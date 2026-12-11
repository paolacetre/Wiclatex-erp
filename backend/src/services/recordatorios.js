// Resumen diario de alertas por correo (instalaciones, mantenimientos, entregas, stock).
// Se envía una vez al día a partir de HORA_RECORDATORIO; si el PC estaba apagado a esa hora,
// se envía apenas el servidor arranque ese mismo día.
const mongoose = require('mongoose')
const RegistroEnvio = require('../models/RegistroEnvio')
const { calcularAlertas } = require('./alertas')
const { enviarCorreo, correoConfigurado, destinatarios, explicarError, logoCorreo } = require('../utils/correo')
const { pushConfigurado, enviarATodos } = require('../utils/push')
const SuscripcionPush = require('../models/SuscripcionPush')

const REVISAR_CADA_MS = 15 * 60 * 1000
const REINTENTAR_TRAS_MS = 60 * 60 * 1000
const DIA = 24 * 60 * 60 * 1000

const horaEnvio = () => {
  const h = Number(process.env.HORA_RECORDATORIO)
  return Number.isInteger(h) && h >= 0 && h <= 23 ? h : 7
}

const dosDigitos = (n) => String(n).padStart(2, '0')
const fechaLocal = (d = new Date()) => `${d.getFullYear()}-${dosDigitos(d.getMonth() + 1)}-${dosDigitos(d.getDate())}`

const escapar = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

const NIVELES = {
  critica: { icono: '⛔', texto: 'Urgente', color: '#B42318', fondo: '#FEECEB' },
  advertencia: { icono: '⚠️', texto: 'Pronto', color: '#93590B', fondo: '#FEF4DC' },
  info: { icono: 'ℹ️', texto: 'Aviso', color: '#005B82', fondo: '#E6F5FC' }
}

// Orden de las secciones: lo que más le importa al dueño primero
const SECCIONES = [
  ['solicitud', '📥 Solicitudes de la página web'],
  ['cobro', '💰 Cobros'],
  ['mantenimiento', '🔧 Mantenimientos'],
  ['instalacion', '🏭 Instalaciones'],
  ['entrega', '🚚 Entregas'],
  ['stock', '📦 Inventario'],
  ['capacitacion', '📚 Capacitaciones'],
  ['sistema', '🗄️ Sistema']
]

// Fechas de formulario: medianoche UTC → se muestran en UTC para no correr el día
function relativo(fecha) {
  const d = new Date(fecha)
  const n = new Date()
  const dias = Math.round((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())) / DIA)
  return dias === 0 ? 'HOY' : dias === 1 ? 'mañana' : dias === -1 ? 'ayer' : dias > 0 ? `en ${dias} días` : `hace ${-dias} días`
}

function cuando(fecha) {
  if (!fecha) return ''
  const texto = new Date(fecha).toLocaleDateString('es-CO', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })
  return `${texto} (${relativo(fecha)})`
}

// Notificación corta para el celular: lo más importante primero (máx. 3 líneas)
const ICONO_PUSH = { solicitud: '📥', cobro: '💰', mantenimiento: '🔧', instalacion: '🏭', entrega: '🚚', capacitacion: '📚', stock: '📦', sistema: '🗄️' }
const ORDEN_PUSH = ['solicitud', 'mantenimiento', 'instalacion', 'cobro', 'entrega', 'capacitacion', 'stock', 'sistema']

function construirPush(alertas, resumen) {
  if (!alertas.length) {
    return { titulo: 'WICLATEX · Sin pendientes', cuerpo: 'No hay instalaciones ni mantenimientos pendientes ✅', url: '/agenda', etiqueta: 'resumen-diario' }
  }
  const ordenadas = [...alertas].sort(
    (a, b) =>
      (a.nivel === 'critica' ? 0 : 1) - (b.nivel === 'critica' ? 0 : 1) ||
      ORDEN_PUSH.indexOf(a.tipo) - ORDEN_PUSH.indexOf(b.tipo) ||
      new Date(a.fecha || 8.64e15) - new Date(b.fecha || 8.64e15)
  )
  const lineas = ordenadas.slice(0, 3).map((a) => `${ICONO_PUSH[a.tipo] || '•'} ${a.titulo}${a.fecha ? ` (${relativo(a.fecha)})` : ''}`)
  if (alertas.length > 3) lineas.push(`y ${alertas.length - 3} más…`)
  const urgentes = resumen.critica ? ` · ${resumen.critica} urgente${resumen.critica === 1 ? '' : 's'}` : ''
  return {
    titulo: `WICLATEX · ${alertas.length} pendiente${alertas.length === 1 ? '' : 's'}${urgentes}`,
    cuerpo: lineas.join('\n'),
    url: '/agenda',
    etiqueta: 'resumen-diario'
  }
}

function construirCorreo(alertas, resumen) {
  const hoy = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })
  const urgentes = resumen.critica ? ` · ${resumen.critica} urgente${resumen.critica === 1 ? '' : 's'}` : ''
  const asunto = alertas.length
    ? `WICLATEX · ${alertas.length} pendiente${alertas.length === 1 ? '' : 's'}${urgentes} (${hoy})`
    : `WICLATEX · Sin pendientes (${hoy})`
  const enlace = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/alerts`

  const secciones = SECCIONES.map(([tipo, titulo]) => [titulo, alertas.filter((a) => a.tipo === tipo)]).filter(([, l]) => l.length)

  const texto =
    `Resumen de WICLATEX ERP — ${hoy}\n\n` +
    (alertas.length
      ? secciones
          .map(([titulo, lista]) =>
            `${titulo.replace(/^\S+\s/, '').toUpperCase()}\n` +
            lista.map((a) => `- [${NIVELES[a.nivel].texto}] ${a.titulo}${a.fecha ? ` — ${cuando(a.fecha)}` : ''}\n  ${a.detalle}`).join('\n')
          )
          .join('\n\n')
      : 'No hay instalaciones, mantenimientos ni entregas pendientes. ✅') +
    `\n\nVer en el sistema: ${enlace}\n`

  const filas = (lista) =>
    lista
      .map((a) => {
        const n = NIVELES[a.nivel]
        return `<tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e3e6ee;vertical-align:top;white-space:nowrap">
            <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:600;color:${n.color};background:${n.fondo}">${n.icono} ${n.texto}</span>
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e3e6ee">
            <div style="font-weight:600;color:#1f2937">${escapar(a.titulo)}</div>
            <div style="color:#5b6474;font-size:13px">${escapar(a.detalle)}</div>
            ${a.fecha ? `<div style="color:#1f2937;font-size:13px;margin-top:2px">📅 ${escapar(cuando(a.fecha))}</div>` : ''}
          </td>
        </tr>`
      })
      .join('')

  const html = `<div style="font-family:Segoe UI,Roboto,Arial,sans-serif;max-width:620px;margin:0 auto;color:#1f2937">
    <div style="background:#2A145D;color:#fff;padding:18px 22px;border-radius:10px 10px 0 0">
      <table role="presentation" style="border-collapse:collapse"><tr>
        <td style="padding:0 14px 0 0;vertical-align:middle">${logoCorreo(44)}</td>
        <td style="vertical-align:middle;text-align:center;color:#fff;font-size:15px;font-weight:600;letter-spacing:1.5px;line-height:1.3">GRUPO EMPRESARIAL<br>WICLATEX</td>
      </tr></table>
    </div>
    <div style="border:1px solid #e3e6ee;border-top:0;border-radius:0 0 10px 10px;padding:18px 22px">
      <p style="margin:0 0 4px;font-size:16px;font-weight:600">Resumen del ${escapar(hoy)}</p>
      <p style="margin:0 0 14px;color:#5b6474">
        ${alertas.length ? `Tienes <strong>${alertas.length}</strong> pendiente${alertas.length === 1 ? '' : 's'}${resumen.critica ? `, <strong style="color:#B42318">${resumen.critica} urgente${resumen.critica === 1 ? '' : 's'}</strong>` : ''}.` : 'No hay pendientes por ahora. ✅'}
      </p>
      ${secciones
        .map(([titulo, lista]) => `<h3 style="font-size:15px;margin:18px 0 4px">${titulo}</h3><table style="width:100%;border-collapse:collapse;font-size:14px">${filas(lista)}</table>`)
        .join('')}
      <p style="margin:22px 0 6px">
        <a href="${escapar(enlace)}" style="background:#0079AD;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Abrir alertas en el sistema</a>
      </p>
      <p style="color:#8a92a3;font-size:12px;margin-top:16px">Recordatorio automático de WICLATEX ERP. Se envía una vez al día solo cuando hay pendientes.</p>
    </div>
  </div>`

  return { asunto, texto, html }
}

// Envía el resumen. tipo "manual" (botón "Enviar ahora") lo envía aunque no haya pendientes.
// Envía el resumen por correo y como notificación push al celular.
// tipo "manual" (botón "Enviar resumen ahora") lo envía aunque no haya pendientes.
async function enviarResumen({ tipo = 'resumen_diario' } = {}) {
  const fecha = fechaLocal()
  const para = correoConfigurado() ? destinatarios() : []
  const { alertas, resumen } = await calcularAlertas()
  const base = { tipo, fecha, destinatarios: para, alertas: alertas.length }

  if (!alertas.length && tipo === 'resumen_diario') {
    await RegistroEnvio.create({ ...base, enviado: false, ok: true })
    return { enviado: false, push: 0, alertas: 0, para, motivo: 'No había pendientes; no se envió nada.' }
  }

  // Push primero: si el correo falla, la notificación igual llega
  let push = 0
  if (pushConfigurado()) {
    try {
      push = (await enviarATodos(construirPush(alertas, resumen))).enviados
    } catch (error) {
      console.error(`⚠ No se pudo enviar la notificación push: ${error.message}`)
    }
  }

  if (!para.length) {
    await RegistroEnvio.create({ ...base, enviado: false, push_enviados: push, ok: true })
    return { enviado: false, push, alertas: alertas.length, para }
  }

  try {
    const { asunto, texto, html } = construirCorreo(alertas, resumen)
    const r = await enviarCorreo({ para: para.join(', '), asunto, texto, html })
    await RegistroEnvio.create({ ...base, enviado: r.enviado, push_enviados: push, ok: true })
    return { enviado: r.enviado, push, alertas: alertas.length, para }
  } catch (error) {
    const mensaje = explicarError(error)
    await RegistroEnvio.create({ ...base, enviado: false, push_enviados: push, ok: false, error: mensaje }).catch(() => {})
    throw Object.assign(new Error(mensaje), { causa: error, push })
  }
}

let ultimoIntento = 0

async function revisar() {
  try {
    if (mongoose.connection.readyState !== 1) return
    if (!correoConfigurado() && !pushConfigurado()) return
    const ahora = new Date()
    if (ahora.getHours() < horaEnvio()) return
    if (Date.now() - ultimoIntento < REINTENTAR_TRAS_MS) return
    if (await RegistroEnvio.exists({ tipo: 'resumen_diario', fecha: fechaLocal(ahora), ok: true })) return

    ultimoIntento = Date.now()
    const r = await enviarResumen({ tipo: 'resumen_diario' })
    console.log(r.motivo
      ? `✓ Resumen diario: ${r.motivo}`
      : `✓ Resumen diario (${r.alertas} pendientes): correo ${r.enviado ? `a ${r.para.join(', ')}` : 'no enviado'} · push a ${r.push} dispositivo${r.push === 1 ? '' : 's'}`)
  } catch (error) {
    console.error(`⚠ No se pudo enviar el resumen diario: ${error.message}`)
  }
}

function iniciarRecordatorios() {
  setTimeout(revisar, 20 * 1000) // primera revisión poco después de arrancar (cuando ya hay base de datos)
  setInterval(revisar, REVISAR_CADA_MS)
}

async function estadoRecordatorios() {
  const ultimo = await RegistroEnvio.findOne().sort({ createdAt: -1 }).lean()
  const ultimoEnviado = await RegistroEnvio.findOne({ enviado: true }).sort({ createdAt: -1 }).lean()
  return {
    configurado: correoConfigurado(),
    remitente: process.env.EMAIL_USER && !/^(tu_correo|pega_aqui)/.test(process.env.EMAIL_USER) ? process.env.EMAIL_USER : null,
    destinatarios: destinatarios(),
    hora: horaEnvio(),
    push: { configurado: pushConfigurado(), dispositivos: await SuscripcionPush.countDocuments() },
    ultimo_intento: ultimo,
    ultimo_enviado: ultimoEnviado
  }
}

module.exports = { iniciarRecordatorios, enviarResumen, estadoRecordatorios, construirCorreo, construirPush, revisar }
