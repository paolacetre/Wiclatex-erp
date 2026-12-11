import { fecha, diasHasta, textoDias } from '../../utils/formato'

export const NIVELES = {
  critica: { icono: '⛔', texto: 'Crítica' },
  advertencia: { icono: '⚠', texto: 'Advertencia' },
  info: { icono: 'ℹ', texto: 'Aviso' }
}

export const TIPOS_ALERTA = {
  solicitud: 'Solicitudes web',
  cobro: 'Cobros',
  sistema: 'Sistema',
  stock: 'Stock',
  mantenimiento: 'Mantenimientos',
  instalacion: 'Instalaciones',
  entrega: 'Entregas',
  capacitacion: 'Capacitaciones'
}

export function cuandoAlerta(alerta) {
  if (!alerta.fecha) return null
  return `${fecha(alerta.fecha)} (${textoDias(diasHasta(alerta.fecha))})`
}
