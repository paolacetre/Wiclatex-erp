// PDF de cotización / pedido con la marca WICLATEX (A4, pdfkit)
const PDFDocument = require('pdfkit')
const Sale = require('../models/Sale')
const { resumenPago } = require('../models/Sale')
const ConfiguracionSitio = require('../models/ConfiguracionSitio')

const COLOR = {
  morado: '#2A145D',
  texto: '#1F2937',
  texto2: '#5B6474',
  borde: '#E3E6EE',
  fondo: '#F5F6FA',
  rojo: '#B42318'
}

const MARGEN = 40
const DIA = 24 * 60 * 60 * 1000

// Las fuentes estándar del PDF solo tienen caracteres latinos: se quitan emojis y símbolos raros
const PERMITIDOS = new Set('—–‘’“”•…€'.split(''))
const limpio = (t) => Array.from(String(t ?? '')).filter((c) => c.charCodeAt(0) <= 255 || PERMITIDOS.has(c)).join('').trim()

function pesos(v) {
  const n = Number(v || 0)
  const dec = Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2
  return `$${n.toLocaleString('es-CO', { minimumFractionDigits: dec, maximumFractionDigits: dec })}`
}

const fechaLarga = (d) => new Date(d).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })

const SIGLAS = { NIT: 'NIT', 'Cédula de ciudadanía': 'CC', 'Cédula de extranjería': 'CE', Pasaporte: 'Pasaporte' }
function documento(c) {
  if (!c?.numero_documento) return ''
  const n = /^\d+$/.test(c.numero_documento) ? Number(c.numero_documento).toLocaleString('es-CO') : c.numero_documento
  return `${SIGLAS[c.tipo_documento] || c.tipo_documento || ''} ${n}${c.digito_verificacion ? `-${c.digito_verificacion}` : ''}`.trim()
}

// Los cuatro colores del símbolo del logo, en el mismo orden de sus trazos
const LOGO = {
  colores: ['#F6A21D', '#E63A2E', '#1BA6D9', '#2EB34B'],
  // Mismas coordenadas que frontend/src/components/common/Simbolo.jsx (caja de 96 x 130)
  trazos: [
    ['#F6A21D', [[-27, -30], [-40, -43], [-40, 57]]],
    ['#2EB34B', [[27, 30], [40, 43], [40, -57]]],
    ['#E63A2E', [[-40, 57], [13, 4]]],
    ['#1BA6D9', [[40, -57], [-13, -4]]]
  ]
}

function franja(doc, x, y, ancho, alto) {
  const cuarto = ancho / 4
  LOGO.colores.forEach((color, i) => doc.rect(x + i * cuarto, y, i === 3 ? ancho - 3 * cuarto : cuarto, alto).fill(color))
}

// Ícono de la app: el símbolo de colores del logo sobre el fondo morado del logo
function logo(doc, x, y, lado) {
  doc.save()
  const fondo = doc.linearGradient(x, y, x, y + lado)
  fondo.stop(0, '#1A1030').stop(0.55, '#2A145D').stop(1, '#4B3D88')
  doc.roundedRect(x, y, lado, lado, lado * 0.2).fill(fondo)
  const k = (lado * 0.6) / 130
  const p = ([px, py]) => [x + lado / 2 + px * k, y + lado / 2 + py * k]
  doc.lineWidth(15 * k).lineJoin('round').lineCap('round')
  for (const [color, puntos] of LOGO.trazos) {
    doc.moveTo(...p(puntos[0]))
    puntos.slice(1).forEach((punto) => doc.lineTo(...p(punto)))
    doc.stroke(color)
  }
  doc.restore()
}

function encabezado(doc, venta, config) {
  const e = config.empresa || {}
  const ancho = doc.page.width - 2 * MARGEN
  const esCotizacion = venta.estado === 'Cotización'

  logo(doc, MARGEN, MARGEN, 46)
  const xTexto = MARGEN + 58
  doc.fillColor(COLOR.morado).font('Helvetica-Bold').fontSize(19).text(limpio(e.nombre || 'WICLATEX'), xTexto, MARGEN + 2, { width: 260 })
  const lineas = [
    e.razon_social && limpio(e.razon_social),
    e.nit && `NIT ${limpio(e.nit)}`,
    [e.telefono && `Tel. ${limpio(e.telefono)}`, e.whatsapp && `WhatsApp ${limpio(e.whatsapp)}`].filter(Boolean).join(' · '),
    e.email && limpio(e.email),
    [e.direccion, e.ciudad].filter(Boolean).map(limpio).join(', ')
  ].filter(Boolean)
  doc.font('Helvetica').fontSize(8.5).fillColor(COLOR.texto2)
  lineas.forEach((l) => doc.text(l, xTexto, undefined, { width: 270 }))
  const finIzquierda = doc.y

  // Bloque derecho: tipo de documento, número y fechas
  const xDer = MARGEN + ancho - 210
  doc.font('Helvetica-Bold').fontSize(16).fillColor(COLOR.morado)
    .text(esCotizacion || venta.estado === 'Cancelado' ? 'COTIZACIÓN' : 'PEDIDO', xDer, MARGEN, { width: 210, align: 'right' })
  doc.fontSize(11).fillColor(COLOR.texto).text(`N° ${limpio(venta.numero_venta)}`, xDer, undefined, { width: 210, align: 'right' })
  doc.moveDown(0.3).font('Helvetica').fontSize(9).fillColor(COLOR.texto2)
  doc.text(`Fecha: ${fechaLarga(venta.fecha_venta || venta.createdAt)}`, xDer, undefined, { width: 210, align: 'right' })
  if (esCotizacion) {
    const dias = config.cotizacion?.validez_dias || 15
    const vence = new Date(new Date(venta.fecha_venta || venta.createdAt).getTime() + dias * DIA)
    doc.text(`Válida hasta: ${fechaLarga(vence)}`, xDer, undefined, { width: 210, align: 'right' })
  } else if (venta.fecha_entrega_estimada) {
    doc.text(`Entrega estimada: ${new Date(venta.fecha_entrega_estimada).toLocaleDateString('es-CO', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })}`, xDer, undefined, { width: 210, align: 'right' })
  }
  if (venta.estado === 'Cancelado') {
    doc.moveDown(0.2).font('Helvetica-Bold').fontSize(10).fillColor(COLOR.rojo).text('ANULADA', xDer, undefined, { width: 210, align: 'right' })
  }

  const y = Math.max(finIzquierda, doc.y, MARGEN + 46) + 14
  franja(doc, MARGEN, y, ancho, 3)
  return y + 16
}

function bloqueCliente(doc, cliente, y) {
  const ancho = doc.page.width - 2 * MARGEN
  const mitad = (ancho - 32) / 2
  const c = cliente || {}
  const izquierda = [documento(c), c.contacto_principal && `Contacto: ${limpio(c.contacto_principal)}`].filter(Boolean)
  const derecha = [
    c.telefono && `Tel. ${limpio(c.telefono)}`,
    c.email && limpio(c.email),
    [c.direccion, c.ciudad].filter(Boolean).map(limpio).join(', ')
  ].filter(Boolean)

  doc.font('Helvetica').fontSize(9)
  const altoIzq = 14 + 15 + izquierda.length * 12
  const altoDer = 14 + derecha.reduce((s, l) => s + doc.heightOfString(l, { width: mitad }) + 1, 0)
  const alto = Math.max(altoIzq, altoDer, 50) + 14

  doc.roundedRect(MARGEN, y, ancho, alto, 6).fill(COLOR.fondo)
  doc.font('Helvetica-Bold').fontSize(7.5).fillColor(COLOR.texto2).text('CLIENTE', MARGEN + 14, y + 10, { characterSpacing: 1 })
  doc.font('Helvetica-Bold').fontSize(11.5).fillColor(COLOR.texto).text(limpio(c.nombre_empresa || '—'), MARGEN + 14, y + 22, { width: mitad })
  doc.font('Helvetica').fontSize(9).fillColor(COLOR.texto2)
  izquierda.forEach((l) => doc.text(l, MARGEN + 14, undefined, { width: mitad }))
  let yd = y + 22
  derecha.forEach((l) => {
    doc.text(l, MARGEN + 18 + mitad + 14, yd, { width: mitad })
    yd = doc.y + 1
  })
  return y + alto + 18
}

const COLUMNAS = [
  { clave: 'n', titulo: '#', ancho: 24, alinear: 'left' },
  { clave: 'producto', titulo: 'Producto', ancho: null, alinear: 'left' },
  { clave: 'cantidad', titulo: 'Cant.', ancho: 46, alinear: 'right' },
  { clave: 'unitario', titulo: 'Valor unitario', ancho: 96, alinear: 'right' },
  { clave: 'total', titulo: 'Valor total', ancho: 100, alinear: 'right' }
]

function anchos(doc) {
  const ancho = doc.page.width - 2 * MARGEN
  const fijo = COLUMNAS.reduce((s, c) => s + (c.ancho || 0), 0)
  return COLUMNAS.map((c) => ({ ...c, ancho: c.ancho || ancho - fijo }))
}

function cabeceraTabla(doc, y) {
  const cols = anchos(doc)
  doc.rect(MARGEN, y, doc.page.width - 2 * MARGEN, 22).fill(COLOR.morado)
  let x = MARGEN
  doc.font('Helvetica-Bold').fontSize(8.5).fillColor('#FFFFFF')
  cols.forEach((c) => {
    doc.text(c.titulo, x + 6, y + 7, { width: c.ancho - 12, align: c.alinear })
    x += c.ancho
  })
  return y + 22
}

const limiteInferior = (doc) => doc.page.height - MARGEN - 30

function tabla(doc, venta, y) {
  const cols = anchos(doc)
  y = cabeceraTabla(doc, y)
  venta.productos.forEach((l, i) => {
    const p = l.producto || {}
    const nombre = limpio(p.nombre || 'Producto')
    const detalle = [p.codigo_producto && `Código ${limpio(p.codigo_producto)}`, p.tipo && limpio(p.tipo)].filter(Boolean).join(' · ')
    const anchoProd = cols[1].ancho - 12
    doc.font('Helvetica-Bold').fontSize(9.5)
    const altoNombre = doc.heightOfString(nombre, { width: anchoProd })
    doc.font('Helvetica').fontSize(8)
    const altoDetalle = detalle ? doc.heightOfString(detalle, { width: anchoProd }) + 2 : 0
    const alto = Math.max(altoNombre + altoDetalle + 14, 26)

    if (y + alto > limiteInferior(doc)) {
      doc.addPage()
      y = cabeceraTabla(doc, MARGEN)
    }
    if (i % 2 === 1) doc.rect(MARGEN, y, doc.page.width - 2 * MARGEN, alto).fill(COLOR.fondo)

    let x = MARGEN
    const celdas = {
      n: String(i + 1),
      cantidad: String(l.cantidad),
      unitario: pesos(l.precio_unitario),
      total: pesos(l.subtotal ?? l.cantidad * l.precio_unitario)
    }
    cols.forEach((c) => {
      if (c.clave === 'producto') {
        doc.font('Helvetica-Bold').fontSize(9.5).fillColor(COLOR.texto).text(nombre, x + 6, y + 7, { width: anchoProd })
        if (detalle) doc.font('Helvetica').fontSize(8).fillColor(COLOR.texto2).text(detalle, x + 6, doc.y + 2, { width: anchoProd })
      } else {
        doc.font(c.clave === 'total' ? 'Helvetica-Bold' : 'Helvetica').fontSize(9.5).fillColor(c.clave === 'n' ? COLOR.texto2 : COLOR.texto)
          .text(celdas[c.clave], x + 6, y + 7, { width: c.ancho - 12, align: c.alinear })
      }
      x += c.ancho
    })
    y += alto
    doc.moveTo(MARGEN, y).lineTo(doc.page.width - MARGEN, y).lineWidth(0.5).stroke(COLOR.borde)
  })
  return y
}

function totales(doc, venta, y) {
  const filas = [
    ['Subtotal', pesos(venta.subtotal)],
    [`IVA (${Number(venta.iva_porcentaje ?? 19).toLocaleString('es-CO')} %)`, pesos(venta.iva)]
  ]
  // En un pedido con abonos se muestra lo pagado y lo que falta, debajo del total
  const pago = resumenPago(venta)
  const conPagos = pago.estado_pago && pago.pagado > 0
  const alto = filas.length * 18 + 34 + (conPagos ? 44 : 0)
  if (y + alto + 12 > limiteInferior(doc)) {
    doc.addPage()
    y = MARGEN
  }
  const ancho = 230
  const x = doc.page.width - MARGEN - ancho
  y += 12
  doc.font('Helvetica').fontSize(9.5)
  filas.forEach(([t, v]) => {
    doc.fillColor(COLOR.texto2).text(t, x, y, { width: 120 })
    doc.fillColor(COLOR.texto).text(v, x + 110, y, { width: ancho - 110, align: 'right' })
    y += 18
  })
  doc.roundedRect(x - 8, y, ancho + 8, 28, 5).fill(COLOR.morado)
  doc.font('Helvetica-Bold').fontSize(11).fillColor('#FFFFFF').text('TOTAL', x + 2, y + 9, { width: 100 })
  doc.fontSize(12).text(pesos(venta.total), x + 90, y + 8, { width: ancho - 98, align: 'right' })
  y += 28
  if (conPagos) {
    y += 8
    doc.font('Helvetica').fontSize(9.5)
    doc.fillColor(COLOR.texto2).text('Abonos recibidos', x, y, { width: 120 })
    doc.fillColor(COLOR.texto).text(pesos(pago.pagado), x + 110, y, { width: ancho - 110, align: 'right' })
    y += 18
    doc.font('Helvetica-Bold').fillColor(pago.saldo > 0 ? COLOR.rojo : COLOR.texto)
    doc.text(pago.saldo > 0 ? 'Saldo pendiente' : 'Pagado en su totalidad', x, y, { width: 130 })
    if (pago.saldo > 0) doc.text(pesos(pago.saldo), x + 110, y, { width: ancho - 110, align: 'right' })
    y += 18
  }
  return y + 22
}

function seccionTexto(doc, titulo, contenido, y) {
  const texto = limpio(contenido)
  if (!texto) return y
  const ancho = doc.page.width - 2 * MARGEN
  doc.font('Helvetica').fontSize(9)
  const alto = doc.heightOfString(texto, { width: ancho }) + 18
  if (y + alto > limiteInferior(doc)) {
    doc.addPage()
    y = MARGEN
  }
  doc.font('Helvetica-Bold').fontSize(8).fillColor(COLOR.texto2).text(titulo.toUpperCase(), MARGEN, y, { characterSpacing: 0.8 })
  doc.font('Helvetica').fontSize(9).fillColor(COLOR.texto).text(texto, MARGEN, doc.y + 4, { width: ancho })
  return doc.y + 14
}

function pies(doc, config) {
  const e = config.empresa || {}
  const rango = doc.bufferedPageRange()
  const pie = [limpio(e.nombre || 'WICLATEX'), e.telefono && limpio(e.telefono), e.email && limpio(e.email)].filter(Boolean).join(' · ')
  for (let i = rango.start; i < rango.start + rango.count; i++) {
    doc.switchToPage(i)
    const margenInferior = doc.page.margins.bottom
    doc.page.margins.bottom = 0 // escribir en el margen sin que se cree otra página
    const y = doc.page.height - MARGEN + 6
    doc.moveTo(MARGEN, y - 8).lineTo(doc.page.width - MARGEN, y - 8).lineWidth(0.5).stroke(COLOR.borde)
    doc.font('Helvetica').fontSize(7.5).fillColor(COLOR.texto2)
    doc.text(pie, MARGEN, y, { width: 360, lineBreak: false })
    doc.text(`Página ${i + 1} de ${rango.count}`, doc.page.width - MARGEN - 120, y, { width: 120, align: 'right', lineBreak: false })
    doc.page.margins.bottom = margenInferior
  }
}

function dibujar(venta, config) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: MARGEN,
      bufferPages: true,
      info: {
        Title: `${venta.estado === 'Cotización' ? 'Cotización' : 'Pedido'} N° ${venta.numero_venta}`,
        Author: limpio(config.empresa?.nombre || 'WICLATEX'),
        Creator: 'WICLATEX ERP'
      }
    })
    const partes = []
    doc.on('data', (p) => partes.push(p))
    doc.on('end', () => resolve(Buffer.concat(partes)))
    doc.on('error', reject)

    let y = encabezado(doc, venta, config)
    y = bloqueCliente(doc, venta.cliente, y)
    y = tabla(doc, venta, y)
    y = totales(doc, venta, y)
    y = seccionTexto(doc, 'Observaciones', venta.notas, y)
    seccionTexto(doc, 'Condiciones', config.cotizacion?.condiciones, y)
    pies(doc, config)
    doc.end()
  })
}

const nombreArchivo = (venta) =>
  `${venta.estado === 'Cotización' || venta.estado === 'Cancelado' ? 'Cotizacion' : 'Pedido'}-${String(venta.numero_venta).replace(/[^\w-]+/g, '_')}.pdf`

// Devuelve { buffer, archivo, venta, config } o null si la venta no existe
async function generarPdfVenta(id) {
  const [venta, config] = await Promise.all([
    Sale.findById(id).populate('cliente').populate('productos.producto'),
    ConfiguracionSitio.obtener()
  ])
  if (!venta) return null
  const buffer = await dibujar(venta, config)
  return { buffer, archivo: nombreArchivo(venta), venta, config }
}

module.exports = { generarPdfVenta, pesos }
