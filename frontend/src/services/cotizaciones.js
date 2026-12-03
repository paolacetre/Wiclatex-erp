// PDF de cotizaciones/pedidos: ver, compartir por WhatsApp y enviar por correo
import apiClient from './apiClient'
import { enlaceWhatsApp } from '../utils/contacto'
import { pesos } from '../utils/formato'

const esCotizacion = (venta) => venta.estado === 'Cotización' || venta.estado === 'Cancelado'
export const tipoDocumento = (venta) => (esCotizacion(venta) ? 'cotización' : 'pedido')
export const nombrePdf = (venta) =>
  `${esCotizacion(venta) ? 'Cotizacion' : 'Pedido'}-${String(venta.numero_venta).replace(/[^\w-]+/g, '_')}.pdf`

// Celular o tableta (pantalla táctil): ahí se usa "Compartir" del sistema y la descarga
const esTactil = () => window.matchMedia?.('(pointer: coarse)').matches

async function obtenerPdf(id) {
  try {
    return await apiClient.get(`/sales/${id}/pdf`, { responseType: 'blob' })
  } catch (err) {
    // Con responseType "blob" el mensaje de error del servidor también llega como Blob
    const data = err.response?.data
    if (data instanceof Blob) {
      try {
        err.response.data = JSON.parse(await data.text())
      } catch {
        /* sin mensaje legible */
      }
    }
    throw err
  }
}

function descargar(blob, nombre) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

// En el PC abre el PDF en otra pestaña; en el celular lo descarga
export async function verPdf(venta) {
  // La pestaña se abre antes de esperar al servidor para que el navegador no la bloquee
  const pestana = esTactil() ? null : window.open('', '_blank')
  try {
    const blob = await obtenerPdf(venta._id)
    if (pestana) {
      const url = URL.createObjectURL(blob)
      pestana.location.href = url
      setTimeout(() => URL.revokeObjectURL(url), 5 * 60000)
    } else {
      descargar(blob, nombrePdf(venta))
    }
  } catch (err) {
    pestana?.close()
    throw err
  }
}

export function textoParaCliente(venta, cliente) {
  const saludo = cliente?.contacto_principal || ''
  return `Hola${saludo ? ` ${saludo}` : ''}, te envío la ${tipoDocumento(venta)} N° ${venta.numero_venta} por ${pesos(venta.total)}.`
}

// Celular: hoja de "Compartir" con el PDF adjunto (elige WhatsApp y el contacto).
// PC: descarga el PDF y abre el chat de WhatsApp del cliente para adjuntarlo.
// Devuelve 'compartido' | 'cancelado' | 'descargado'
export async function compartirPorWhatsApp(venta, cliente) {
  const blob = await obtenerPdf(venta._id)
  const texto = textoParaCliente(venta, cliente)
  const archivo = new File([blob], nombrePdf(venta), { type: 'application/pdf' })

  if (esTactil() && navigator.canShare?.({ files: [archivo] })) {
    try {
      await navigator.share({ files: [archivo], title: `${tipoDocumento(venta)} N° ${venta.numero_venta}`, text: texto })
      return 'compartido'
    } catch (err) {
      if (err.name === 'AbortError') return 'cancelado'
      // Si el sistema no deja compartir, se sigue con descargar + abrir el chat
    }
  }
  descargar(blob, nombrePdf(venta))
  const enlace = enlaceWhatsApp(cliente?.telefono, `${texto} Te adjunto el PDF.`) || `https://wa.me/?text=${encodeURIComponent(texto)}`
  window.open(enlace, '_blank', 'noopener')
  return 'descargado'
}

export const enviarPorCorreo = (venta, para, mensaje) => apiClient.post(`/sales/${venta._id}/enviar`, { para, mensaje })
