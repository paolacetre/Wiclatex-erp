import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient, { textoError } from '../services/apiClient'
import { useApp } from '../hooks/useApp'
import { useAuth } from '../hooks/useAuth'
import { enlaceLlamar, enlaceWhatsApp } from '../utils/contacto'
import { pesos } from '../utils/formato'
import { confirmar } from '../utils/confirmar'
import ConvertirModal from '../components/solicitudes/ConvertirModal'
import AccionesCotizacion from '../components/sales/AccionesCotizacion'
import './SolicitudesPage.css'

const FILTROS = [
  ['Nueva', 'Nuevas'],
  ['En contacto', 'En contacto'],
  ['Convertida', 'Convertidas'],
  ['Descartada', 'Descartadas'],
  ['', 'Todas']
]

const CLASE_ESTADO = { Nueva: 'nueva', 'En contacto': 'contacto', Convertida: 'convertida', Descartada: 'descartada' }

function recibida(fecha) {
  const d = new Date(fecha)
  const minutos = Math.round((Date.now() - d.getTime()) / 60000)
  const hace = minutos < 60 ? `hace ${Math.max(minutos, 1)} min` : minutos < 1440 ? `hace ${Math.round(minutos / 60)} h` : `hace ${Math.round(minutos / 1440)} días`
  return `${hace} · ${d.toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
}

function Notas({ solicitud, alGuardar }) {
  const [texto, setTexto] = useState(solicitud.notas || '')
  const cambiado = texto !== (solicitud.notas || '')
  return (
    <div className="sol-notas">
      <label htmlFor={`notas-${solicitud._id}`}>Notas internas</label>
      <textarea
        id={`notas-${solicitud._id}`}
        rows={2}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onBlur={() => cambiado && alGuardar(texto)}
        placeholder="Solo las ve tu equipo. Ej.: llamé el martes, pide precio con instalación."
      />
    </div>
  )
}

function Tarjeta({ s, esAdmin, alCambiar, alConvertir }) {
  const { agregarNotificacion } = useApp()
  const saludo = `Hola ${s.nombre.split(/\s+/)[0]}, te escribimos de WICLATEX por tu solicitud de cotización.`
  const whatsapp = enlaceWhatsApp(s.telefono, saludo)
  const llamar = enlaceLlamar(s.telefono)

  async function actualizar(cambios, aviso) {
    try {
      await apiClient.put(`/solicitudes/${s._id}`, cambios)
      if (aviso) agregarNotificacion(aviso, 'success')
      alCambiar()
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo actualizar la solicitud'), 'error', 6000)
    }
  }

  async function eliminar() {
    const ok = await confirmar(`¿Eliminar la solicitud de ${s.nombre}? Úsalo solo para spam o duplicados.`, { titulo: 'Eliminar solicitud', aceptar: 'Eliminar', peligro: true })
    if (!ok) return
    try {
      await apiClient.delete(`/solicitudes/${s._id}`)
      agregarNotificacion('Solicitud eliminada', 'success')
      alCambiar()
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo eliminar'), 'error')
    }
  }

  return (
    <article className={`panel sol-tarjeta sol-${CLASE_ESTADO[s.estado]}`}>
      <header className="sol-cabecera">
        <div>
          <h2>
            {s.nombre}
            {s.empresa && <span className="sol-empresa"> · {s.empresa}</span>}
          </h2>
          <p className="texto-secundario">Recibida {recibida(s.createdAt)}{s.ciudad ? ` · ${s.ciudad}` : ''}</p>
        </div>
        <span className={`sol-estado sol-estado-${CLASE_ESTADO[s.estado]}`}>{s.estado}</span>
      </header>

      <div className="sol-contacto">
        {llamar && <a className="btn" href={llamar}>📞 {s.telefono}</a>}
        {whatsapp && <a className="btn" href={whatsapp} target="_blank" rel="noopener noreferrer">💬 WhatsApp</a>}
        {s.email && <a className="btn" href={`mailto:${s.email}`}>✉️ {s.email}</a>}
        {s.numero_documento && <span className="texto-secundario">{s.tipo_documento} {s.numero_documento}</span>}
      </div>

      {s.productos?.length > 0 && (
        <ul className="sol-productos">
          {s.productos.map((p, i) => (
            <li key={i}>
              <strong>{p.cantidad} ×</strong> {p.producto?.nombre || p.nombre}
              {p.producto?.precio != null && <span className="texto-secundario"> · {pesos(p.producto.precio)} c/u</span>}
            </li>
          ))}
        </ul>
      )}
      {s.mensaje && <blockquote className="sol-mensaje">{s.mensaje}</blockquote>}

      <Notas solicitud={s} alGuardar={(notas) => actualizar({ notas }, 'Notas guardadas')} />

      <footer className="sol-acciones">
        {s.venta ? (
          <div className="sol-convertida">
            <span>
              ✅ Cotización <strong>N° {s.venta.numero_venta}</strong> · {pesos(s.venta.total)}
              {s.cliente && (
                <> · <Link to={`/clients/${s.cliente._id}`}>{s.cliente.nombre_empresa}</Link></>
              )}
            </span>
            <AccionesCotizacion venta={s.venta} cliente={{ ...s.cliente, contacto_principal: s.nombre, email: s.email, telefono: s.telefono }} compacta />
          </div>
        ) : (
          <>
            {s.estado !== 'Descartada' && (
              <button type="button" className="btn btn-primary" onClick={() => alConvertir(s._id)}>📄 Crear cotización</button>
            )}
            {s.estado === 'Nueva' && (
              <button type="button" className="btn" onClick={() => actualizar({ estado: 'En contacto' }, 'Marcada como "En contacto"')}>
                Marcar en contacto
              </button>
            )}
            {s.estado !== 'Descartada' ? (
              <button type="button" className="btn" onClick={() => actualizar({ estado: 'Descartada' }, 'Solicitud descartada')}>Descartar</button>
            ) : (
              <button type="button" className="btn" onClick={() => actualizar({ estado: 'Nueva' }, 'Solicitud reabierta')}>Reabrir</button>
            )}
          </>
        )}
        {esAdmin && (
          <button type="button" className="btn sol-eliminar" onClick={eliminar}>Eliminar</button>
        )}
      </footer>
    </article>
  )
}

export default function SolicitudesPage() {
  const { usuario } = useAuth()
  const esAdmin = usuario?.rol === 'Administrador'
  const [estado, setEstado] = useState('Nueva')
  const [lista, setLista] = useState(null)
  const [resumen, setResumen] = useState(null)
  const [error, setError] = useState('')
  const [convirtiendo, setConvirtiendo] = useState(null)

  const cargar = useCallback(() => {
    setError('')
    Promise.all([apiClient.get('/solicitudes', { params: estado ? { estado } : {} }), apiClient.get('/solicitudes/resumen')])
      .then(([l, r]) => {
        setLista(Array.isArray(l) ? l : [])
        setResumen(r.por_estado)
      })
      .catch((err) => setError(textoError(err, 'No se pudieron cargar las solicitudes')))
  }, [estado])

  useEffect(() => {
    cargar()
  }, [cargar])

  if (usuario && !['Administrador', 'Representante'].includes(usuario.rol)) {
    return <p className="panel">Esta sección es para el administrador y los representantes de ventas.</p>
  }

  const total = resumen ? Object.values(resumen).reduce((a, b) => a + b, 0) : 0

  return (
    <div className="sol-pagina">
      <div className="sol-titulo">
        <div>
          <h1 className="page-title">Solicitudes de la web</h1>
          <p className="page-subtitle">Lo que llega desde el formulario de cotización de la página web.</p>
        </div>
        <a className="btn" href="/" target="_blank" rel="noopener noreferrer">🌐 Ver página web</a>
      </div>

      <div className="sol-filtros" role="group" aria-label="Filtrar por estado">
        {FILTROS.map(([valor, texto]) => (
          <button
            key={texto}
            type="button"
            className={`sol-chip ${estado === valor ? 'activo' : ''}`}
            aria-pressed={estado === valor}
            onClick={() => setEstado(valor)}
          >
            {texto}
            {resumen && <span className="sol-chip-n">{valor ? resumen[valor] : total}</span>}
          </button>
        ))}
      </div>

      {error && (
        <div className="panel sol-error" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={cargar}>↻ Reintentar</button>
        </div>
      )}

      {!lista && !error && <p className="texto-secundario">Cargando…</p>}

      {lista && lista.length === 0 && (
        <div className="panel sol-vacio">
          {estado === 'Nueva' ? (
            <>
              <p><strong>No hay solicitudes nuevas.</strong></p>
              <p className="texto-secundario">
                Cuando alguien pida una cotización en la página web, aparecerá aquí y te llegará un aviso al celular y al correo.
              </p>
            </>
          ) : (
            <p className="texto-secundario">No hay solicitudes en esta lista.</p>
          )}
        </div>
      )}

      <div className="sol-lista">
        {lista?.map((s) => (
          <Tarjeta key={s._id} s={s} esAdmin={esAdmin} alCambiar={cargar} alConvertir={setConvirtiendo} />
        ))}
      </div>

      {convirtiendo && (
        <ConvertirModal solicitudId={convirtiendo} alCerrar={() => { setConvirtiendo(null); cargar() }} alConvertir={cargar} />
      )}
    </div>
  )
}
