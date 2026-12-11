import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient, { textoError } from '../services/apiClient'
import GraficoBarras from '../components/dashboard/GraficoBarras'
import NivelAlerta from '../components/alerts/NivelAlerta'
import { cuandoAlerta } from '../components/alerts/alertas'
import { useAuth } from '../hooks/useAuth'
import { ROLES_CARTERA } from '../services/cartera'
import { dinero, dineroCompacto, ejeDinero, numero, mesCorto, mesLargo } from '../utils/formato'
import './DashboardPage.css'

const recortar = (texto, max = 18) => (String(texto).length > max ? `${String(texto).slice(0, max - 1)}…` : texto)
const plural = (n, uno, varios) => `${numero(n)} ${n === 1 ? uno : varios}`

export default function DashboardPage() {
  const { usuario } = useAuth()
  const veCartera = ROLES_CARTERA.includes(usuario?.rol)
  const [reporte, setReporte] = useState(null)
  const [alertas, setAlertas] = useState(null)
  const [error, setError] = useState('')

  const cargar = useCallback(() => {
    setError('')
    return Promise.all([apiClient.get('/reports/dashboard'), apiClient.get('/alerts')])
      .then(([r, a]) => {
        setReporte(r)
        setAlertas(a)
      })
      .catch((err) => setError(textoError(err, 'No se pudieron cargar los datos del dashboard')))
  }, [])

  useEffect(() => {
    cargar()
  }, [cargar])

  if (error) {
    return (
      <div className="panel dashboard-error" role="alert">
        <h2>
          <span aria-hidden="true">⚠️</span> No se pudo cargar el dashboard
        </h2>
        <p>{error}</p>
        <button className="btn btn-primary" onClick={cargar}>
          ↻ Reintentar
        </button>
      </div>
    )
  }
  if (!reporte) return <p className="texto-secundario">Cargando dashboard…</p>

  const { kpis } = reporte
  const resumenAlertas = alertas?.resumen || { total: 0, critica: 0 }

  return (
    <div className="dashboard">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Resumen general de Grupo Empresarial WICLATEX</p>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <div className="stat-label">Ventas confirmadas</div>
          <div className="stat-value">{dineroCompacto(kpis.ventas_confirmadas_monto)}</div>
          <div className="stat-sub">{plural(kpis.ventas_confirmadas, 'venta', 'ventas')}</div>
        </div>
        {veCartera && (
          <Link to="/cartera" className="stat stat-enlace">
            <div className="stat-label">Por cobrar</div>
            <div className="stat-value">{dineroCompacto(kpis.por_cobrar)}</div>
            <div className="stat-sub">{kpis.ventas_con_saldo ? plural(kpis.ventas_con_saldo, 'venta con saldo', 'ventas con saldo') : 'Todo al día'}</div>
          </Link>
        )}
        <div className="stat">
          <div className="stat-label">Cotizaciones abiertas</div>
          <div className="stat-value">{numero(kpis.cotizaciones_abiertas)}</div>
          <div className="stat-sub">{dinero(kpis.cotizaciones_monto)} cotizado</div>
        </div>
        <div className="stat">
          <div className="stat-label">Clientes activos</div>
          <div className="stat-value">{numero(kpis.clientes)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Productos activos</div>
          <div className="stat-value">{numero(kpis.productos)}</div>
        </div>
        <div className="stat">
          <div className="stat-label">Instalaciones programadas</div>
          <div className="stat-value">{numero(kpis.instalaciones_programadas)}</div>
          <div className="stat-sub">{plural(kpis.capacitaciones_programadas, 'capacitación programada', 'capacitaciones programadas')}</div>
        </div>
        <Link to="/alerts" className="stat stat-enlace">
          <div className="stat-label">Alertas</div>
          <div className="stat-value">{numero(resumenAlertas.total)}</div>
          <div className="stat-sub">
            {resumenAlertas.critica ? (
              <span className="nivel nivel-critica">
                <span aria-hidden="true">⛔</span> {plural(resumenAlertas.critica, 'crítica', 'críticas')}
              </span>
            ) : (
              'Ninguna crítica'
            )}
          </div>
        </Link>
      </div>

      <div className="dashboard-graficos">
        <GraficoBarras
          className="grafico-ancho"
          titulo="Ventas confirmadas por mes"
          subtitulo="Últimos 12 meses · pedidos, en proceso y completadas"
          datos={reporte.ventas_por_mes}
          categoria="mes"
          valor="monto"
          etiquetaCategoria="Mes"
          etiquetaValor="Monto"
          formatoValor={dinero}
          formatoEje={ejeDinero}
          formatoCategoria={mesCorto}
          formatoTitulo={mesLargo}
          extra={(d) => plural(d.ventas, 'venta', 'ventas')}
          vacio="Aún no hay ventas confirmadas en los últimos 12 meses."
        />

        <GraficoBarras
          horizontal
          titulo="Productos más vendidos"
          subtitulo="Top 5 por unidades vendidas"
          datos={reporte.top_productos}
          categoria="nombre"
          valor="unidades"
          etiquetaCategoria="Producto"
          etiquetaValor="Unidades"
          formatoValor={numero}
          formatoCategoria={(n) => recortar(n, 34)}
          formatoTitulo={(n) => n}
          extra={(d) => dinero(d.monto)}
          vacio="Aún no hay productos vendidos."
        />

        <GraficoBarras
          horizontal
          titulo="Ventas por estado"
          subtitulo="Cantidad de ventas en cada etapa"
          datos={reporte.ventas_por_estado}
          categoria="estado"
          valor="ventas"
          etiquetaCategoria="Estado"
          etiquetaValor="Ventas"
          formatoValor={numero}
          extra={(d) => dinero(d.monto)}
          vacio="Aún no hay ventas registradas."
        />

        <GraficoBarras
          horizontal
          titulo="Instalaciones por estado"
          datos={reporte.instalaciones_por_estado}
          categoria="estado"
          valor="cantidad"
          etiquetaCategoria="Estado"
          etiquetaValor="Instalaciones"
          formatoValor={numero}
          vacio="Aún no hay instalaciones registradas."
        />

        <section className="panel">
          <div className="dashboard-panel-cabecera">
            <h2>Alertas prioritarias</h2>
            <Link to="/alerts">Ver todas</Link>
          </div>
          {!alertas?.alertas.length ? (
            <p className="vacio"><span aria-hidden="true">✅</span> No hay alertas por ahora.</p>
          ) : (
            <ul className="dashboard-alertas">
              {alertas.alertas.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <NivelAlerta nivel={a.nivel} />
                  <div>
                    <Link to={a.enlace}>{a.titulo}</Link>
                    {a.fecha && <div className="texto-secundario">{cuandoAlerta(a)}</div>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
