import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import apiClient, { textoError } from '../services/apiClient'
import { fecha, dinero, dineroCompacto, documento, pesos } from '../utils/formato'
import { etiquetaPago } from '../services/cartera'
import './ClientHistoryPage.css'

const resumenProductos = (venta) =>
  (venta.productos || [])
    .map((l) => `${l.producto?.nombre || 'Producto eliminado'} × ${l.cantidad}`)
    .join(', ') || '—'

export default function ClientHistoryPage() {
  const { id } = useParams()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    setDatos(null)
    setError('')
    apiClient
      .get(`/clients/${id}/historial`)
      .then(setDatos)
      .catch((err) => setError(textoError(err, 'No se pudo cargar el historial')))
  }, [id])

  if (error) {
    return (
      <div>
        <Link to="/clients" className="btn">← Volver a clientes</Link>
        <p className="vacio">{error}</p>
      </div>
    )
  }
  if (!datos) return <p>Cargando historial...</p>

  const { cliente, ventas, instalaciones, mantenimientos, resumen } = datos
  const contacto = [
    documento(cliente),
    cliente.contacto_principal,
    cliente.email,
    cliente.telefono,
    [cliente.ciudad, cliente.pais].filter(Boolean).join(', ')
  ].filter(Boolean)

  return (
    <div className="historial">
      <Link to="/clients" className="historial-volver">← Clientes</Link>
      <div>
        <h1 className="page-title">{cliente.nombre_empresa}</h1>
        <p className="page-subtitle">{contacto.join(' · ') || 'Sin datos de contacto'}</p>
        {!cliente.estado && <p className="nivel nivel-advertencia">⚠ Cliente desactivado</p>}
      </div>

      <div className="stat-grid">
        <div className="stat">
          <div className="stat-label">Total comprado</div>
          <div className="stat-value">{dineroCompacto(resumen.total_comprado)}</div>
          <div className="stat-sub">
            {dinero(resumen.total_comprado)} · {resumen.ventas_confirmadas}{' '}
            {resumen.ventas_confirmadas === 1 ? 'venta' : 'ventas'}
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Saldo pendiente</div>
          <div className="stat-value">{dineroCompacto(resumen.saldo_pendiente)}</div>
          <div className="stat-sub">
            {resumen.ventas_con_saldo
              ? `${resumen.ventas_con_saldo} ${resumen.ventas_con_saldo === 1 ? 'venta' : 'ventas'} por cobrar`
              : 'Al día'}
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Cotizaciones abiertas</div>
          <div className="stat-value">{resumen.cotizaciones_abiertas}</div>
          <div className="stat-sub">{dineroCompacto(resumen.cotizaciones_monto)} cotizado</div>
        </div>
        <div className="stat">
          <div className="stat-label">Instalaciones</div>
          <div className="stat-value">{resumen.instalaciones}</div>
          <div className="stat-sub">{resumen.mantenimientos} mantenimientos realizados</div>
        </div>
        <div className="stat">
          <div className="stat-label">Última compra</div>
          <div className="stat-value">{fecha(resumen.ultima_compra) || '—'}</div>
        </div>
      </div>

      <section className="panel">
        <h2>Compras y cotizaciones ({ventas.length})</h2>
        {ventas.length === 0 ? (
          <p className="vacio">Este cliente todavía no tiene ventas registradas.</p>
        ) : (
          <div className="historial-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Productos</th>
                  <th>Entrega estimada</th>
                  <th className="num">Total</th>
                  <th className="num">Saldo</th>
                </tr>
              </thead>
              <tbody>
                {ventas.map((v) => (
                  <tr key={v._id}>
                    <td>{v.numero_venta}</td>
                    <td>{fecha(v.fecha_venta)}</td>
                    <td>{v.estado}</td>
                    <td>{resumenProductos(v)}</td>
                    <td>{fecha(v.fecha_entrega_estimada) || '—'}</td>
                    <td className="num">{dinero(v.total)}</td>
                    <td className="num">{etiquetaPago(v) ? (v.saldo > 0 ? pesos(v.saldo) : etiquetaPago(v).texto) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Instalaciones ({instalaciones.length})</h2>
        {instalaciones.length === 0 ? (
          <p className="vacio">No hay equipos instalados para este cliente.</p>
        ) : (
          <div className="historial-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Equipo</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                  <th>Técnico</th>
                  <th>Próx. mantenimiento</th>
                  <th className="num">Mantenimientos</th>
                </tr>
              </thead>
              <tbody>
                {instalaciones.map((i) => (
                  <tr key={i._id}>
                    <td>{i.numero_instalacion}</td>
                    <td>{i.producto?.nombre || '—'}</td>
                    <td>{fecha(i.fecha_instalacion)}</td>
                    <td>{i.estado}</td>
                    <td>{i.tecnico_asignado?.nombre || '—'}</td>
                    <td>{fecha(i.fecha_proximo_mantenimiento) || '—'}</td>
                    <td className="num">{i.historial_mantenimientos?.length || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="panel">
        <h2>Historial técnico ({mantenimientos.length})</h2>
        {mantenimientos.length === 0 ? (
          <p className="vacio">
            Sin mantenimientos registrados. Se registran desde <Link to="/installations">Instalaciones → 🔧 Mantenimientos</Link>.
          </p>
        ) : (
          <div className="historial-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Equipo</th>
                  <th>Instalación</th>
                  <th>Tipo</th>
                  <th>Técnico</th>
                  <th>Trabajo realizado</th>
                </tr>
              </thead>
              <tbody>
                {mantenimientos.map((m) => (
                  <tr key={m._id}>
                    <td>{fecha(m.fecha)}</td>
                    <td>{m.producto?.nombre || '—'}</td>
                    <td>{m.instalacion.numero_instalacion}</td>
                    <td>{m.tipo}</td>
                    <td>{m.tecnico?.nombre || '—'}</td>
                    <td>{m.descripcion}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
