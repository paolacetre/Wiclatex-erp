// Aviso inmediato al dueño cuando llega una solicitud desde la página web: celular (push) + correo
const { enviarARoles } = require('../utils/push')
const { enviarCorreo, correoConfigurado, destinatarios } = require('../utils/correo')

const ROLES_SOLICITUDES = ['Administrador', 'Representante']

const escapar = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

function resumenProductos(s) {
  return (s.productos || []).map((p) => `${p.cantidad} × ${p.nombre}`).join(', ')
}

async function avisarNuevaSolicitud(s) {
  const quien = s.empresa ? `${s.nombre} (${s.empresa})` : s.nombre
  const productos = resumenProductos(s)
  const resultado = { push: null, correo: false }

  try {
    resultado.push = await enviarARoles(ROLES_SOLICITUDES, {
      titulo: '📥 Nueva solicitud de cotización',
      cuerpo: [quien, productos || s.mensaje?.slice(0, 90), s.ciudad].filter(Boolean).join(' · '),
      url: '/solicitudes',
      etiqueta: `solicitud-${s._id}`
    })
  } catch (error) {
    console.error(`⚠ No se pudo enviar el push de la solicitud: ${error.message}`)
  }

  if (correoConfigurado() && destinatarios().length) {
    const filas = [
      ['Nombre', s.nombre],
      ['Empresa', s.empresa],
      ['Documento', s.numero_documento && `${s.tipo_documento || ''} ${s.numero_documento}`.trim()],
      ['Celular / teléfono', s.telefono],
      ['Correo', s.email],
      ['Ciudad', s.ciudad],
      ['Productos', productos],
      ['Mensaje', s.mensaje]
    ].filter(([, v]) => v)
    const texto = filas.map(([k, v]) => `${k}: ${v}`).join('\n')
    const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#1f2937;max-width:560px">
      <h2 style="color:#2A145D;margin:0 0 4px">Nueva solicitud desde la página web</h2>
      <p style="color:#5b6474;margin:0 0 16px">Responde pronto: entra al sistema → <b>Solicitudes</b>.</p>
      <table style="border-collapse:collapse;width:100%">${filas
        .map(([k, v]) => `<tr><td style="padding:6px 10px;color:#5b6474;vertical-align:top;white-space:nowrap">${escapar(k)}</td><td style="padding:6px 10px">${escapar(v).replace(/\n/g, '<br>')}</td></tr>`)
        .join('')}</table></div>`
    try {
      await enviarCorreo({
        para: destinatarios().join(', '),
        asunto: `📥 Solicitud de cotización: ${quien}`,
        texto,
        html,
        responderA: s.email || undefined
      })
      resultado.correo = true
    } catch (error) {
      console.error(`⚠ No se pudo enviar el correo de la solicitud: ${error.message}`)
    }
  }
  return resultado
}

module.exports = { avisarNuevaSolicitud, ROLES_SOLICITUDES }
