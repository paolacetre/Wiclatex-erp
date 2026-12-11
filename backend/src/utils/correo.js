const path = require('path')
const nodemailer = require('nodemailer')

// Símbolo del logo para los correos: Gmail no muestra SVG, así que va como PNG incrustado (cid).
// enviarCorreo lo adjunta solo cuando el HTML usa logoCorreo().
const LOGO_CID = 'logo-wiclatex'
const LOGO_ADJUNTO = { filename: 'wiclatex.png', path: path.join(__dirname, '../assets/simbolo-wiclatex.png'), cid: LOGO_CID }
const logoCorreo = (alto = 44) =>
  `<img src="cid:${LOGO_CID}" alt="" width="${Math.round((alto * 120) / 163)}" height="${alto}" style="display:block;border:0">`

// Valores de ejemplo del .env: mientras sigan ahí, el correo se considera sin configurar
const EJEMPLOS = ['tu_correo', 'tu_contraseña', 'pega_aqui']
const esEjemplo = (v) => EJEMPLOS.some((e) => String(v || '').startsWith(e))

function correoConfigurado() {
  const usuario = process.env.EMAIL_USER || ''
  const clave = process.env.EMAIL_PASS || ''
  return Boolean(usuario && clave && !esEjemplo(usuario) && !esEjemplo(clave))
}

const remitente = () => (esEjemplo(process.env.EMAIL_USER) ? null : process.env.EMAIL_USER || null)

// Quién recibe los recordatorios: NOTIFICACIONES_PARA (separados por coma) o, si no hay, el mismo EMAIL_USER
function destinatarios() {
  const lista = String(process.env.NOTIFICACIONES_PARA || '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.includes('@'))
  if (lista.length) return lista
  return remitente() ? [remitente()] : []
}

function crearTransporte() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      // Google muestra la contraseña de aplicación en grupos de 4 con espacios; se quitan
      pass: String(process.env.EMAIL_PASS || '').replace(/\s+/g, '')
    }
  })
}

let transporte = null
const obtenerTransporte = () => (transporte ||= crearTransporte())

// Traduce los errores de Gmail/SMTP a algo que se pueda resolver
function explicarError(error) {
  const texto = `${error?.code || ''} ${error?.responseCode || ''} ${error?.message || ''}`
  if (/EAUTH|535|534|Username and Password not accepted|Application-specific password required/i.test(texto)) {
    return 'Gmail rechazó el usuario o la contraseña. EMAIL_PASS debe ser la "contraseña de aplicación" de 16 letras ' +
      '(no la contraseña normal de Gmail) y la cuenta debe tener activa la verificación en dos pasos.'
  }
  if (/ENOTFOUND|EAI_AGAIN|ETIMEDOUT|ECONNREFUSED|ECONNECTION|ESOCKET/i.test(texto)) {
    return 'No se pudo conectar con el servidor de Gmail (smtp.gmail.com). Revisa la conexión a internet o el firewall/antivirus.'
  }
  if (/Daily user sending limit|550 5\.4\.5/i.test(texto)) {
    return 'Gmail alcanzó el límite diario de envíos de la cuenta. Se podrá enviar de nuevo en unas horas.'
  }
  return `Error al enviar el correo: ${error?.message || error}`
}

// Devuelve { enviado: true } si salió por correo; si el correo no está configurado,
// en desarrollo muestra el mensaje en la consola del backend para poder probar el flujo.
// nombre: cómo aparece el remitente; responderA: a dónde van las respuestas; adjuntos: [{ filename, content }]
async function enviarCorreo({ para, asunto, texto, html, nombre = 'WICLATEX ERP', responderA, adjuntos }) {
  if (!correoConfigurado()) {
    if (process.env.NODE_ENV !== 'production') {
      console.log('\n──── Correo (no configurado, se muestra aquí) ────')
      console.log(`Para: ${para}\nAsunto: ${asunto}\n\n${texto}`)
      console.log('──────────────────────────────────────────────────\n')
    }
    return { enviado: false }
  }
  await obtenerTransporte().sendMail({
    from: `"${String(nombre).replace(/"/g, '')}" <${process.env.EMAIL_USER}>`,
    to: para,
    replyTo: responderA || undefined,
    subject: asunto,
    text: texto,
    html,
    attachments: [...(adjuntos || []), ...(html?.includes(`cid:${LOGO_CID}`) ? [LOGO_ADJUNTO] : [])]
  })
  return { enviado: true }
}

module.exports = { enviarCorreo, correoConfigurado, crearTransporte, destinatarios, remitente, explicarError, logoCorreo }
