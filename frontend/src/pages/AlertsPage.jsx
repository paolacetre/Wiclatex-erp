import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient, { textoError } from '../services/apiClient'
import NivelAlerta from '../components/alerts/NivelAlerta'
import { TIPOS_ALERTA, cuandoAlerta } from '../components/alerts/alertas'
import RecordatoriosCorreo from '../components/alerts/RecordatoriosCorreo'
import { useAuth } from '../hooks/useAuth'
import './AlertsPage.css'

export default function AlertsPage() {
  const { usuario } = useAuth()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [tipo, setTipo] = useState('todos')
  const [cargando, setCargando] = useState(false)

  const cargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setDatos(await apiClient.get('/alerts'))
    } catch (err) {
      setError(textoError(err, 'No se pudieron cargar las alertas'))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  const conteo = useMemo(() => {
    const c = {}
    ;(datos?.alertas || []).forEach((a) => { c[a.tipo] = (c[a.tipo] || 0) + 1 })
    return c
  }, [datos])

  const visibles = (datos?.alertas || []).filter((a) => tipo === 'todos' || a.tipo === tipo)

  return (
    <div className="alertas">
      <div className="alertas-cabecera">
        <div>
          <h1 className="page-title">Alertas</h1>
          <p className="page-subtitle">
            Pendientes vencidos y lo que vence en los próximos {datos?.dias_aviso ?? 7} días.
          </p>
        </div>
        <button className="btn" onClick={cargar} disabled={cargando}>
          {cargando ? 'Actualizando…' : '↻ Actualizar'}
        </button>
      </div>

      {datos && (
        <div className="stat-grid">
          <div className="stat">
            <div className="stat-label">Críticas</div>
            <div className="stat-value">{datos.resumen.critica}</div>
            <div className="stat-sub">Vencidas o sin stock</div>
          </div>
          <div className="stat">
            <div className="stat-label">Advertencias</div>
            <div className="stat-value">{datos.resumen.advertencia}</div>
            <div className="stat-sub">Vencen pronto o stock bajo</div>
          </div>
          <div className="stat">
            <div className="stat-label">Avisos</div>
            <div className="stat-value">{datos.resumen.info}</div>
            <div className="stat-sub">Instalaciones y capacitaciones próximas</div>
          </div>
        </div>
      )}

      {usuario?.rol === 'Administrador' && <RecordatoriosCorreo />}

      <div className="alertas-filtros" role="group" aria-label="Filtrar por tipo">
        <button className={`filtro ${tipo === 'todos' ? 'activo' : ''}`} aria-pressed={tipo === 'todos'} onClick={() => setTipo('todos')}>
          Todas ({datos?.resumen.total ?? 0})
        </button>
        {Object.entries(TIPOS_ALERTA).map(([clave, etiqueta]) => (
          <button
            key={clave}
            className={`filtro ${tipo === clave ? 'activo' : ''}`}
            aria-pressed={tipo === clave}
            onClick={() => setTipo(clave)}
          >
            {etiqueta} ({conteo[clave] || 0})
          </button>
        ))}
      </div>

      {error && <p className="vacio">{error}</p>}
      {!datos && !error && <p>Cargando alertas...</p>}

      {datos && visibles.length === 0 && (
        <div className="panel alertas-vacio">
          <span aria-hidden="true">✅</span> No hay alertas {tipo !== 'todos' ? `de ${TIPOS_ALERTA[tipo].toLowerCase()}` : ''} por ahora.
        </div>
      )}

      {visibles.length > 0 && (
        <ul className="alertas-lista">
          {visibles.map((a) => (
            <li key={a.id} className={`alerta alerta-${a.nivel}`}>
              <NivelAlerta nivel={a.nivel} />
              <div className="alerta-cuerpo">
                <strong>{a.titulo}</strong>
                <span className="texto-secundario">{a.detalle}</span>
              </div>
              <span className="alerta-fecha">{cuandoAlerta(a)}</span>
              <Link to={a.enlace} className="btn">Ver</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
