import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient, { textoError } from '../services/apiClient'
import { useApp } from '../hooks/useApp'
import MantenimientosModal from '../components/installations/MantenimientosModal'
import AvisoApp from '../components/movil/AvisoApp'
import { diasHasta, hoyISO } from '../utils/formato'
import { confirmar } from '../utils/confirmar'
import { enlaceLlamar, enlaceMapa, enlaceWhatsApp } from '../utils/contacto'
import './AgendaPage.css'

const RANGOS = [7, 30, 90]

const TIPOS = {
  mantenimiento: { icono: '🔧', nombre: 'Mantenimiento' },
  instalacion: { icono: '🏭', nombre: 'Instalación' },
  entrega: { icono: '🚚', nombre: 'Entrega' },
  capacitacion: { icono: '📚', nombre: 'Capacitación' }
}

// Las fechas vienen como medianoche UTC (solo día): se muestran en UTC para no correr el día
function tituloDia(iso) {
  const texto = new Date(`${iso}T00:00:00Z`).toLocaleDateString('es-CO', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

function agrupar(eventos) {
  const hoy = hoyISO()
  const grupos = new Map()
  for (const e of eventos) {
    const dia = String(e.fecha).slice(0, 10)
    const clave = e.vencido ? 'atrasado' : dia
    if (!grupos.has(clave)) {
      const dias = diasHasta(e.fecha)
      grupos.set(clave, {
        clave,
        titulo: e.vencido ? 'Atrasado' : dia === hoy ? 'Hoy' : dias === 1 ? 'Mañana' : tituloDia(dia),
        subtitulo: e.vencido || dia === hoy || dias === 1 ? null : `en ${dias} días`,
        eventos: []
      })
    }
    grupos.get(clave).eventos.push(e)
  }
  return [...grupos.values()]
}

function EventoAgenda({ evento, onRegistrar, onCompletar }) {
  const tipo = TIPOS[evento.tipo] || { icono: '•', nombre: evento.tipo }
  const c = evento.cliente
  const atraso = evento.vencido ? -diasHasta(evento.fecha) : 0
  const llamar = enlaceLlamar(c?.telefono)
  const whatsapp = enlaceWhatsApp(c?.telefono, c ? `Hola ${c.contacto || c.nombre}, le escribimos de WICLATEX.` : '')
  // Solo con dirección: "Planta 2" o la ciudad sola no sirven para llegar
  const mapa = c?.direccion ? enlaceMapa(c.direccion, c.ciudad) : null

  return (
    <article className={`evento evento-${evento.tipo} ${evento.vencido ? 'evento-vencido' : ''}`}>
      <div className="evento-cabecera">
        <span className="evento-icono" aria-hidden="true">{tipo.icono}</span>
        <div className="evento-textos">
          <div className="evento-tipo">
            {tipo.nombre}
            {evento.vencido && (
              <span className="nivel nivel-critica">
                <span aria-hidden="true">⛔</span> {atraso === 1 ? 'Atrasado 1 día' : `Atrasado ${atraso} días`}
              </span>
            )}
          </div>
          <h3 className="evento-titulo">{evento.titulo.replace(/^[^:]+:\s*/, '')}</h3>
          {c && <div className="evento-cliente">{c.nombre}{c.contacto ? ` · ${c.contacto}` : ''}</div>}
          <div className="evento-detalle texto-secundario">
            {[evento.detalle, evento.lugar, c?.direccion, c?.ciudad, evento.tecnico && `Técnico: ${evento.tecnico}`]
              .filter(Boolean)
              .join(' · ')}
          </div>
        </div>
      </div>

      <div className="evento-acciones">
        {evento.tipo === 'mantenimiento' && (
          <button className="btn btn-primary" onClick={() => onRegistrar(evento)}>
            ✅ Registrar
          </button>
        )}
        {evento.tipo === 'instalacion' && (
          <button className="btn btn-primary" onClick={() => onCompletar(evento)}>
            ✔ Completada
          </button>
        )}
        {evento.tipo === 'entrega' && (
          <Link className="btn" to="/sales">
            Ver venta
          </Link>
        )}
        {llamar && (
          <a className="btn" href={llamar}>
            📞 Llamar
          </a>
        )}
        {whatsapp && (
          <a className="btn" href={whatsapp} target="_blank" rel="noreferrer">
            💬 WhatsApp
          </a>
        )}
        {mapa && (
          <a className="btn" href={mapa} target="_blank" rel="noreferrer">
            📍 Mapa
          </a>
        )}
      </div>
    </article>
  )
}

export default function AgendaPage() {
  const { agregarNotificacion } = useApp()
  const [dias, setDias] = useState(30)
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)

  const cargar = useCallback(() => {
    setError('')
    apiClient
      .get('/agenda', { params: { dias } })
      .then(setDatos)
      .catch((err) => setError(textoError(err, 'No se pudo cargar la agenda')))
  }, [dias])

  useEffect(() => {
    cargar()
  }, [cargar])

  const grupos = useMemo(() => agrupar(datos?.eventos || []), [datos])
  const atrasados = datos?.eventos.filter((e) => e.vencido).length || 0

  async function abrirMantenimiento(evento) {
    try {
      setModal(await apiClient.get(`/installations/${evento.instalacion_id}`))
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo abrir la instalación'), 'error')
    }
  }

  async function completarInstalacion(evento) {
    const ok = await confirmar(`¿Marcar como completada la ${evento.titulo.toLowerCase()}?`, { titulo: 'Completar instalación', aceptar: 'Sí, completada' })
    if (!ok) return
    try {
      await apiClient.put(`/installations/${evento.instalacion_id}`, { estado: 'Completada' })
      agregarNotificacion('Instalación marcada como completada. Recuerda programar su próximo mantenimiento.', 'success', 7000)
      cargar()
    } catch (err) {
      agregarNotificacion(textoError(err, 'No se pudo actualizar la instalación'), 'error')
    }
  }

  return (
    <div className="agenda">
      <div className="agenda-cabecera">
        <div>
          <h1 className="page-title">Agenda</h1>
          <p className="page-subtitle">Instalaciones, mantenimientos y entregas</p>
        </div>
        <div className="agenda-rangos" role="group" aria-label="Días a mostrar">
          {RANGOS.map((r) => (
            <button
              key={r}
              className={`agenda-rango ${r === dias ? 'activo' : ''}`}
              aria-pressed={r === dias}
              onClick={() => setDias(r)}
            >
              {r} días
            </button>
          ))}
        </div>
      </div>

      <AvisoApp />

      {error ? (
        <div className="panel agenda-error" role="alert">
          <p>{error}</p>
          <button className="btn btn-primary" onClick={cargar}>↻ Reintentar</button>
        </div>
      ) : !datos ? (
        <p className="texto-secundario">Cargando agenda…</p>
      ) : grupos.length === 0 ? (
        <div className="panel agenda-vacia">
          <div aria-hidden="true">✅</div>
          <p>No hay instalaciones, mantenimientos ni entregas en los próximos {dias} días.</p>
        </div>
      ) : (
        <>
          <p className="agenda-resumen texto-secundario">
            {datos.eventos.length} pendiente{datos.eventos.length === 1 ? '' : 's'}
            {atrasados ? ` · ${atrasados} atrasado${atrasados === 1 ? '' : 's'}` : ''}
          </p>
          {grupos.map((g) => (
            <section key={g.clave} className={`agenda-grupo ${g.clave === 'atrasado' ? 'agenda-grupo-atrasado' : ''}`}>
              <h2 className="agenda-dia">
                {g.titulo}
                {g.subtitulo && <span className="texto-secundario"> · {g.subtitulo}</span>}
              </h2>
              {g.eventos.map((e) => (
                <EventoAgenda key={e.id} evento={e} onRegistrar={abrirMantenimiento} onCompletar={completarInstalacion} />
              ))}
            </section>
          ))}
        </>
      )}

      {modal && <MantenimientosModal instalacion={modal} onCerrar={() => setModal(null)} onCambio={cargar} />}
    </div>
  )
}
