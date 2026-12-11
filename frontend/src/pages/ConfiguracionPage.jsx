import { useCallback, useEffect, useState } from 'react'
import apiClient, { textoError } from '../services/apiClient'
import { useApp } from '../hooks/useApp'
import { useAuth } from '../hooks/useAuth'
import { enlaceWhatsApp } from '../utils/contacto'
import CopiasSeguridad from '../components/config/CopiasSeguridad'
import './ConfiguracionPage.css'

const MAX_SERVICIOS = 6

// Copia editable (todo como texto para los inputs)
function aFormulario(c) {
  return {
    empresa: { nombre: '', razon_social: '', nit: '', telefono: '', whatsapp: '', email: '', direccion: '', ciudad: '', horario: '', ...c.empresa },
    redes: { facebook: '', instagram: '', tiktok: '', youtube: '', ...c.redes },
    web: {
      titulo: c.web?.titulo || '',
      subtitulo: c.web?.subtitulo || '',
      quienes_somos: c.web?.quienes_somos || '',
      servicios: (c.web?.servicios || []).map((s) => ({ titulo: s.titulo || '', texto: s.texto || '' })),
      mostrar_precios: c.web?.mostrar_precios !== false
    },
    seo: {
      descripcion: c.seo?.descripcion || '',
      google_verificacion: c.seo?.google_verificacion || ''
    },
    cotizacion: {
      iva_porcentaje: String(c.cotizacion?.iva_porcentaje ?? 19),
      validez_dias: String(c.cotizacion?.validez_dias ?? 15),
      condiciones: c.cotizacion?.condiciones || ''
    }
  }
}

function Campo({ id, etiqueta, ayuda, children }) {
  return (
    <div className="cfg-campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && <p className="cfg-ayuda">{ayuda}</p>}
    </div>
  )
}

export default function ConfiguracionPage() {
  const { usuario } = useAuth()
  const { agregarNotificacion } = useApp()
  const [original, setOriginal] = useState(null)
  const [f, setF] = useState(null)
  const [error, setError] = useState('')
  const [errorGuardar, setErrorGuardar] = useState('')
  const [guardando, setGuardando] = useState(false)

  const cargar = useCallback(() => {
    setError('')
    apiClient
      .get('/configuracion')
      .then((c) => {
        const form = aFormulario(c)
        setOriginal(JSON.stringify(form))
        setF(form)
      })
      .catch((err) => setError(textoError(err, 'No se pudo cargar la configuración')))
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  if (usuario?.rol !== 'Administrador') return <p className="panel">Solo el administrador puede cambiar la configuración.</p>
  if (error) {
    return (
      <div className="panel" role="alert">
        <p>{error}</p>
        <button className="btn btn-primary" onClick={cargar}>↻ Reintentar</button>
      </div>
    )
  }
  if (!f) return <p className="texto-secundario">Cargando configuración…</p>

  const cambiado = JSON.stringify(f) !== original
  const poner = (seccion, campo) => (e) => {
    const valor = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setF((x) => ({ ...x, [seccion]: { ...x[seccion], [campo]: valor } }))
  }
  const ponerServicio = (i, campo, valor) =>
    setF((x) => ({ ...x, web: { ...x.web, servicios: x.web.servicios.map((s, j) => (j === i ? { ...s, [campo]: valor } : s)) } }))
  const whatsappValido = !f.empresa.whatsapp || !!enlaceWhatsApp(f.empresa.whatsapp)

  async function guardar(e) {
    e.preventDefault()
    setErrorGuardar('')
    setGuardando(true)
    try {
      const r = await apiClient.put('/configuracion', {
        ...f,
        web: { ...f.web, servicios: f.web.servicios.filter((s) => s.titulo.trim()) },
        cotizacion: {
          ...f.cotizacion,
          iva_porcentaje: Number(f.cotizacion.iva_porcentaje),
          validez_dias: Number(f.cotizacion.validez_dias)
        }
      })
      const form = aFormulario(r.configuracion)
      setOriginal(JSON.stringify(form))
      setF(form)
      agregarNotificacion('Configuración guardada. La página web ya muestra los cambios.', 'success', 5000)
    } catch (err) {
      setErrorGuardar(textoError(err, 'No se pudo guardar'))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="cfg-pagina">
      <form className="cfg" onSubmit={guardar}>
        <div className="cfg-titulo">
          <div>
            <h1 className="page-title">Configuración</h1>
            <p className="page-subtitle">Datos de la empresa, textos de la página web y condiciones de las cotizaciones.</p>
          </div>
          <a className="btn" href="/" target="_blank" rel="noopener noreferrer">🌐 Ver página web</a>
        </div>

        <section className="panel cfg-seccion">
          <h2>🏢 Datos de la empresa</h2>
          <p className="cfg-ayuda">Aparecen en el pie de la página web y en el encabezado de los PDF de cotización. Deja vacío lo que no quieras mostrar.</p>
          <div className="cfg-grilla">
            <Campo id="cfg-nombre" etiqueta="Nombre comercial *">
              <input id="cfg-nombre" required value={f.empresa.nombre} onChange={poner('empresa', 'nombre')} maxLength={80} />
            </Campo>
            <Campo id="cfg-razon" etiqueta="Razón social">
              <input id="cfg-razon" value={f.empresa.razon_social} onChange={poner('empresa', 'razon_social')} maxLength={160} />
            </Campo>
            <Campo id="cfg-nit" etiqueta="NIT de la empresa">
              <input id="cfg-nit" value={f.empresa.nit} onChange={poner('empresa', 'nit')} placeholder="Ej.: 900.123.456-7" maxLength={30} />
            </Campo>
            <Campo id="cfg-tel" etiqueta="Teléfono">
              <input id="cfg-tel" type="tel" value={f.empresa.telefono} onChange={poner('empresa', 'telefono')} maxLength={40} />
            </Campo>
            <Campo
              id="cfg-wa"
              etiqueta="WhatsApp"
              ayuda={whatsappValido ? 'Celular de 10 dígitos. Activa el botón verde de WhatsApp en la página web.' : '⚠ Debe ser un celular colombiano de 10 dígitos que empiece por 3.'}
            >
              <input id="cfg-wa" type="tel" value={f.empresa.whatsapp} onChange={poner('empresa', 'whatsapp')} placeholder="Ej.: 300 123 4567" aria-invalid={!whatsappValido} maxLength={30} />
            </Campo>
            <Campo id="cfg-email" etiqueta="Correo de contacto" ayuda="Se muestra en la web; las respuestas de los clientes a las cotizaciones llegan aquí.">
              <input id="cfg-email" type="email" value={f.empresa.email} onChange={poner('empresa', 'email')} maxLength={160} />
            </Campo>
            <Campo id="cfg-dir" etiqueta="Dirección">
              <input id="cfg-dir" value={f.empresa.direccion} onChange={poner('empresa', 'direccion')} maxLength={160} />
            </Campo>
            <Campo id="cfg-ciudad" etiqueta="Ciudad">
              <input id="cfg-ciudad" value={f.empresa.ciudad} onChange={poner('empresa', 'ciudad')} maxLength={80} />
            </Campo>
            <Campo id="cfg-horario" etiqueta="Horario de atención">
              <input id="cfg-horario" value={f.empresa.horario} onChange={poner('empresa', 'horario')} placeholder="Ej.: Lunes a viernes, 8 a. m. a 5 p. m." maxLength={160} />
            </Campo>
          </div>
        </section>

        <section className="panel cfg-seccion">
          <h2>🌐 Página web</h2>
          <div className="cfg-grilla">
            <Campo id="cfg-titulo" etiqueta="Título principal de la portada">
              <input id="cfg-titulo" value={f.web.titulo} onChange={poner('web', 'titulo')} maxLength={120} />
            </Campo>
            <Campo id="cfg-sub" etiqueta="Subtítulo">
              <input id="cfg-sub" value={f.web.subtitulo} onChange={poner('web', 'subtitulo')} maxLength={300} />
            </Campo>
          </div>
          <Campo id="cfg-nosotros" etiqueta="Quiénes somos" ayuda="Si lo dejas vacío, la sección no aparece en la portada.">
            <textarea id="cfg-nosotros" rows={4} value={f.web.quienes_somos} onChange={poner('web', 'quienes_somos')} maxLength={3000} />
          </Campo>

          <h3 className="cfg-subtitulo">Servicios (sección “Lo que hacemos”)</h3>
          <div className="cfg-servicios">
            {f.web.servicios.map((s, i) => (
              <div className="cfg-servicio" key={i}>
                <input aria-label={`Título del servicio ${i + 1}`} value={s.titulo} onChange={(e) => ponerServicio(i, 'titulo', e.target.value)} placeholder="Título" maxLength={60} />
                <input aria-label={`Descripción del servicio ${i + 1}`} value={s.texto} onChange={(e) => ponerServicio(i, 'texto', e.target.value)} placeholder="Descripción corta" maxLength={300} />
                <button
                  type="button"
                  className="btn"
                  aria-label={`Quitar el servicio ${s.titulo || i + 1}`}
                  onClick={() => setF((x) => ({ ...x, web: { ...x.web, servicios: x.web.servicios.filter((_, j) => j !== i) } }))}
                >
                  ✕
                </button>
              </div>
            ))}
            {f.web.servicios.length < MAX_SERVICIOS && (
              <button
                type="button"
                className="btn cfg-agregar"
                onClick={() => setF((x) => ({ ...x, web: { ...x.web, servicios: [...x.web.servicios, { titulo: '', texto: '' }] } }))}
              >
                + Agregar servicio
              </button>
            )}
          </div>

          <label className="cfg-check">
            <input type="checkbox" checked={f.web.mostrar_precios} onChange={poner('web', 'mostrar_precios')} />
            Mostrar los precios en el catálogo (si lo desactivas, dice “Precio a consultar”)
          </label>
        </section>

        <section className="panel cfg-seccion">
          <h2>🔎 Google y enlaces compartidos</h2>
          <Campo
            id="cfg-seo-desc"
            etiqueta={`Descripción para Google (${f.seo.descripcion.length}/160)`}
            ayuda="Es el texto que sale debajo del nombre en los resultados de Google y al compartir el enlace por WhatsApp o Facebook. Si lo dejas vacío, se usa el subtítulo."
          >
            <textarea
              id="cfg-seo-desc"
              rows={2}
              value={f.seo.descripcion}
              onChange={poner('seo', 'descripcion')}
              maxLength={160}
              placeholder={f.web.subtitulo}
            />
          </Campo>
          <div className="cfg-google" aria-label="Vista previa del resultado en Google">
            <span className="cfg-google-url">{window.location.host}</span>
            <span className="cfg-google-titulo">
              {f.empresa.nombre || 'WICLATEX'} · {f.web.titulo || 'Innovación en telas de punto'}
            </span>
            <span className="cfg-google-texto">{f.seo.descripcion || f.web.subtitulo}</span>
          </div>
          <Campo
            id="cfg-seo-verif"
            etiqueta="Código de verificación de Google Search Console"
            ayuda="Solo cuando registres la página en Google Search Console: elige el método “Etiqueta HTML” y pega aquí el código (o la etiqueta completa)."
          >
            <input
              id="cfg-seo-verif"
              value={f.seo.google_verificacion}
              onChange={poner('seo', 'google_verificacion')}
              placeholder="Ej.: aBcD1234…"
              maxLength={400}
              spellCheck={false}
            />
          </Campo>
        </section>

        <section className="panel cfg-seccion">
          <h2>📣 Redes sociales</h2>
          <p className="cfg-ayuda">Escribe el enlace o el usuario (por ejemplo @wiclatex). Las vacías no se muestran.</p>
          <div className="cfg-grilla">
            {[['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube']].map(([clave, nombre]) => (
              <Campo key={clave} id={`cfg-${clave}`} etiqueta={nombre}>
                <input id={`cfg-${clave}`} value={f.redes[clave]} onChange={poner('redes', clave)} placeholder="@usuario o enlace" maxLength={200} />
              </Campo>
            ))}
          </div>
        </section>

        <section className="panel cfg-seccion">
          <h2>📄 Cotizaciones</h2>
          <div className="cfg-grilla cfg-grilla-3">
            <Campo id="cfg-iva" etiqueta="IVA por defecto (%)" ayuda="Se puede cambiar en cada cotización.">
              <input id="cfg-iva" type="number" min="0" max="100" step="any" required value={f.cotizacion.iva_porcentaje} onChange={poner('cotizacion', 'iva_porcentaje')} />
            </Campo>
            <Campo id="cfg-validez" etiqueta="Validez (días)" ayuda="El PDF muestra “Válida hasta”.">
              <input id="cfg-validez" type="number" min="1" max="365" step="1" required value={f.cotizacion.validez_dias} onChange={poner('cotizacion', 'validez_dias')} />
            </Campo>
          </div>
          <Campo id="cfg-condiciones" etiqueta="Condiciones (al final del PDF)" ayuda="Ej.: forma de pago, tiempos de entrega, garantía, cuenta bancaria.">
            <textarea id="cfg-condiciones" rows={4} value={f.cotizacion.condiciones} onChange={poner('cotizacion', 'condiciones')} maxLength={2000} />
          </Campo>
        </section>

        <div className="cfg-barra">
          {errorGuardar && <p className="cfg-error" role="alert">⚠ {errorGuardar}</p>}
          <span className="texto-secundario">{cambiado ? 'Tienes cambios sin guardar' : 'Todo guardado'}</span>
          <button type="submit" className="btn btn-primary" disabled={!cambiado || guardando}>
            {guardando ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>

      <CopiasSeguridad />
    </div>
  )
}
