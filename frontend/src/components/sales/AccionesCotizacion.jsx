import { useState } from 'react'
import { useApp } from '../../hooks/useApp'
import { textoError } from '../../services/apiClient'
import { verPdf, compartirPorWhatsApp, enviarPorCorreo, tipoDocumento } from '../../services/cotizaciones'
import { pesos } from '../../utils/formato'
import { useTeclaEscape } from '../../hooks/useTeclaEscape'
import BotonIcono from '../common/BotonIcono'
import { IconoPdf, IconoCorreo, IconoWhatsApp } from '../common/IconosAcciones'
import './Cotizacion.css'

function EnviarCorreoModal({ venta, cliente, alCerrar }) {
  const { agregarNotificacion } = useApp()
  const tipo = tipoDocumento(venta)
  const [para, setPara] = useState(cliente?.email || '')
  const [mensaje, setMensaje] = useState(
    `Hola${cliente?.contacto_principal ? ` ${cliente.contacto_principal}` : ''},\n\n` +
      `Adjuntamos la ${tipo} N° ${venta.numero_venta} por un total de ${pesos(venta.total)}.\n\n` +
      'Quedamos atentos a cualquier inquietud.\n\nCordialmente,'
  )
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  useTeclaEscape(!enviando, alCerrar)

  async function enviar(e) {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      const r = await enviarPorCorreo(venta, para.trim(), mensaje)
      agregarNotificacion(r.message, 'success', 5000)
      alCerrar()
    } catch (err) {
      setError(textoError(err, 'No se pudo enviar el correo'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="mc-overlay" onClick={() => !enviando && alCerrar()}>
      <form className="cot-modal" onClick={(e) => e.stopPropagation()} onSubmit={enviar} role="dialog" aria-modal="true" aria-labelledby="cot-correo-titulo">
        <h2 id="cot-correo-titulo">Enviar {tipo} N° {venta.numero_venta} por correo</h2>
        <p className="texto-secundario">Se adjunta el PDF. Si el cliente responde, la respuesta llega al correo de la empresa.</p>
        <label htmlFor="cot-para">Para</label>
        <input id="cot-para" type="email" required value={para} onChange={(e) => setPara(e.target.value)} placeholder="correo@cliente.com" />
        <label htmlFor="cot-mensaje">Mensaje</label>
        <textarea id="cot-mensaje" rows={8} value={mensaje} onChange={(e) => setMensaje(e.target.value)} />
        {error && <p className="cot-error" role="alert">⚠ {error}</p>}
        <div className="cot-modal-pie">
          <button type="button" className="btn" onClick={alCerrar} disabled={enviando}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={enviando}>{enviando ? 'Enviando…' : '✉️ Enviar'}</button>
        </div>
      </form>
    </div>
  )
}

// Botones para la cotización/pedido: ver PDF, enviar por correo y compartir por WhatsApp.
// venta: { _id, numero_venta, total, estado }; cliente: { contacto_principal, email, telefono }
export default function AccionesCotizacion({ venta, cliente, compacta = false }) {
  const { agregarNotificacion } = useApp()
  const [ocupado, setOcupado] = useState('')
  const [correo, setCorreo] = useState(false)

  async function pdf() {
    setOcupado('pdf')
    try {
      await verPdf(venta)
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo generar el PDF'), 'error', 6000)
    } finally {
      setOcupado('')
    }
  }

  async function whatsapp() {
    setOcupado('whatsapp')
    try {
      const r = await compartirPorWhatsApp(venta, cliente)
      if (r === 'descargado') agregarNotificacion('Se descargó el PDF: adjúntalo en el chat de WhatsApp que se abrió.', 'info', 7000)
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo preparar el PDF'), 'error', 6000)
    } finally {
      setOcupado('')
    }
  }

  // En las tablas: solo íconos (el nombre aparece al pasar el mouse)
  if (compacta) {
    return (
      <>
        <span className="cot-acciones cot-compactas">
          <BotonIcono icono={<IconoPdf />} etiqueta="Ver PDF" tono="rojo" onClick={pdf} disabled={!!ocupado} ocupado={ocupado === 'pdf'} />
          <BotonIcono icono={<IconoCorreo />} etiqueta="Enviar por correo" tono="azul" onClick={() => setCorreo(true)} disabled={!!ocupado} />
          <BotonIcono
            icono={<IconoWhatsApp />}
            etiqueta="Compartir por WhatsApp"
            tono="whatsapp"
            onClick={whatsapp}
            disabled={!!ocupado}
            ocupado={ocupado === 'whatsapp'}
          />
        </span>
        {correo && <EnviarCorreoModal venta={venta} cliente={cliente} alCerrar={() => setCorreo(false)} />}
      </>
    )
  }

  return (
    <>
      <span className="cot-acciones">
        <button type="button" className="btn" onClick={pdf} disabled={!!ocupado} title="Ver o descargar el PDF">
          {ocupado === 'pdf' ? '…' : '📄'} PDF
        </button>
        <button type="button" className="btn" onClick={() => setCorreo(true)} disabled={!!ocupado} title="Enviar el PDF por correo">
          ✉️ Correo
        </button>
        <button type="button" className="btn" onClick={whatsapp} disabled={!!ocupado} title="Compartir el PDF por WhatsApp">
          {ocupado === 'whatsapp' ? '…' : '💬'} WhatsApp
        </button>
      </span>
      {correo && <EnviarCorreoModal venta={venta} cliente={cliente} alCerrar={() => setCorreo(false)} />}
    </>
  )
}
