// Página web pública lista para Google y para compartir enlaces por WhatsApp o Facebook.
//
// La web es una app de React: Google ejecuta el JavaScript, pero WhatsApp y Facebook no.
// Por eso el servidor completa el <head> de index.html según la página: título, descripción,
// imagen, enlace canónico y datos estructurados (schema.org) del negocio y de cada producto.
// Las páginas del sistema (login, dashboard…) se marcan "noindex" para que no salgan en Google.
//
// Los títulos deben coincidir con los de frontend/src/hooks/useTitulo.js
const fs = require('fs')
const mongoose = require('mongoose')
const ConfiguracionSitio = require('../models/ConfiguracionSitio')
const Product = require('../models/Product')

const MARCA = 'WICLATEX'
const TITULO_PORTADA = 'Innovación en telas de punto'
const IMAGEN = '/icons/icon-512.png'

const escapar = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// Texto en una línea, máximo `max` caracteres, cortando en una palabra completa
function recortar(texto, max) {
  const t = String(texto || '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  return `${t.slice(0, max - 1).replace(/\s+\S*$/, '')}…`
}

// Dirección pública del sitio. En producción conviene fijarla con SITIO_URL (ej.: https://wiclatex.com)
function urlBase(req) {
  const fija = String(process.env.SITIO_URL || '').trim().replace(/\/+$/, '')
  if (/^https?:\/\/[^/\s]+$/i.test(fija)) return fija
  return `${req.protocol}://${req.get('host')}`
}

const baseLista = () => mongoose.connection.readyState === 1

// Páginas públicas: /, /catalogo, /catalogo/:id, /cotizar
function rutaPublica(ruta) {
  if (ruta === '/' || ruta === '/catalogo' || ruta === '/cotizar') return { pagina: ruta }
  const m = ruta.match(/^\/catalogo\/([^/]+)$/)
  return m ? { pagina: '/catalogo/:id', id: m[1] } : null
}

function datosNegocio(config, base, descripcion) {
  const e = config.empresa || {}
  const direccion = e.direccion || e.ciudad
  const d = {
    '@context': 'https://schema.org',
    '@type': direccion ? 'LocalBusiness' : 'Organization',
    '@id': `${base}/#negocio`,
    name: e.nombre || MARCA,
    url: `${base}/`,
    logo: `${base}${IMAGEN}`,
    image: `${base}${IMAGEN}`
  }
  if (descripcion) d.description = descripcion
  if (e.razon_social) d.legalName = e.razon_social
  if (e.nit) d.taxID = e.nit
  if (e.telefono || e.whatsapp) d.telephone = e.telefono || e.whatsapp
  if (e.email) d.email = e.email
  if (direccion) {
    d.address = { '@type': 'PostalAddress', addressCountry: 'CO' }
    if (e.direccion) d.address.streetAddress = e.direccion
    if (e.ciudad) d.address.addressLocality = e.ciudad
  }
  const redes = Object.values(config.redes || {}).filter(Boolean)
  if (redes.length) d.sameAs = redes
  return d
}

function migas(base, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([nombre, ruta], i) => ({ '@type': 'ListItem', position: i + 1, name: nombre, item: `${base}${ruta}` }))
  }
}

function datosProducto(p, base, url, marca, mostrarPrecios) {
  const imagenes = (p.imagenes?.length ? p.imagenes : p.imagen_url ? [p.imagen_url] : []).filter((x) => /^https?:\/\//.test(x))
  const d = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nombre,
    url,
    category: p.tipo === 'Accesorio' && p.categoria ? `Accesorio · ${p.categoria}` : p.tipo
  }
  if (p.descripcion) d.description = recortar(p.descripcion, 500)
  if (imagenes.length) d.image = imagenes
  if (p.codigo_producto) d.sku = p.codigo_producto
  if (mostrarPrecios && p.precio > 0) {
    d.offers = {
      '@type': 'Offer',
      url,
      price: p.precio,
      priceCurrency: 'COP',
      availability: (p.stock ?? 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@type': 'Organization', name: marca }
    }
  }
  return { datos: d, imagen: imagenes[0] }
}

// Qué va en el <head> de esta dirección
async function describirPagina(req) {
  const ruta = req.path.length > 1 ? req.path.replace(/\/+$/, '') : '/'
  const publica = rutaPublica(ruta)
  if (!publica) return { indexar: false, titulo: `${MARCA} · Sistema` }

  const base = urlBase(req)
  const url = `${base}${ruta === '/' ? '/' : ruta}`
  const config = baseLista() ? (await ConfiguracionSitio.obtener()).toObject() : {}
  const marca = config.empresa?.nombre || MARCA
  const descripcionSitio = recortar(config.seo?.descripcion || config.web?.subtitulo, 160)
  const comun = {
    indexar: true,
    estado: 200,
    marca,
    url,
    imagen: `${base}${IMAGEN}`,
    verificacion: config.seo?.google_verificacion || ''
  }

  if (publica.pagina === '/') {
    return {
      ...comun,
      titulo: `${marca} · ${config.web?.titulo || TITULO_PORTADA}`,
      descripcion: descripcionSitio,
      datos: [datosNegocio(config, base, descripcionSitio)]
    }
  }
  if (publica.pagina === '/catalogo') {
    return {
      ...comun,
      titulo: `Catálogo · ${marca}`,
      descripcion: recortar(`Catálogo de máquinas y accesorios de ${marca}. ${descripcionSitio}`, 160),
      datos: [migas(base, [['Inicio', '/'], ['Catálogo', '/catalogo']])]
    }
  }
  if (publica.pagina === '/cotizar') {
    return {
      ...comun,
      titulo: `Solicitar cotización · ${marca}`,
      descripcion: recortar(`Pide una cotización a ${marca}: elige los productos y te respondemos con precios y disponibilidad.`, 160)
    }
  }

  // Producto
  const p =
    baseLista() && mongoose.isValidObjectId(publica.id)
      ? await Product.findOne({ _id: publica.id, ...Product.VISIBLES_WEB }).lean()
      : null
  if (!p) return { ...comun, indexar: false, estado: 404, titulo: `Producto no encontrado · ${marca}` }
  const { datos, imagen } = datosProducto(p, base, url, marca, config.web?.mostrar_precios !== false)
  const tipo = p.tipo === 'Accesorio' && p.categoria ? `${p.categoria} (accesorio)` : p.tipo
  return {
    ...comun,
    titulo: `${p.nombre} · ${marca}`,
    descripcion: recortar(p.descripcion || `${tipo} ${p.nombre}${p.codigo_producto ? `, código ${p.codigo_producto}` : ''}. Cotiza con ${marca}.`, 160),
    imagen: imagen || comun.imagen,
    tipoOg: 'product',
    datos: [datos, migas(base, [['Inicio', '/'], ['Catálogo', '/catalogo'], [p.nombre, ruta]])]
  }
}

function etiquetas(p) {
  const t = [`<title>${escapar(p.titulo)}</title>`]
  if (!p.indexar) {
    t.push('<meta name="robots" content="noindex, nofollow" />')
    return t
  }
  const meta = (atributo, nombre, valor) => valor && t.push(`<meta ${atributo}="${nombre}" content="${escapar(valor)}" />`)
  meta('name', 'description', p.descripcion)
  t.push(`<link rel="canonical" href="${escapar(p.url)}" />`)
  meta('property', 'og:site_name', p.marca)
  meta('property', 'og:type', p.tipoOg || 'website')
  meta('property', 'og:locale', 'es_CO')
  meta('property', 'og:title', p.titulo)
  meta('property', 'og:description', p.descripcion)
  meta('property', 'og:url', p.url)
  meta('property', 'og:image', p.imagen)
  meta('name', 'twitter:card', 'summary')
  meta('name', 'google-site-verification', p.verificacion)
  for (const d of p.datos || []) {
    // "<" escapado: un texto del negocio nunca puede cerrar el <script>
    t.push(`<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`)
  }
  return t
}

// index.html sin su <title> ni su descripción (los pone cada página); se relee si cambia
let plantilla = { ruta: '', mtime: 0, html: '' }
function leerPlantilla(ruta) {
  const { mtimeMs } = fs.statSync(ruta)
  if (plantilla.ruta !== ruta || plantilla.mtime !== mtimeMs) {
    const html = fs
      .readFileSync(ruta, 'utf8')
      .replace(/<title>[\s\S]*?<\/title>\s*/i, '')
      .replace(/<meta\s+name=["']description["'][^>]*>\s*/i, '')
    plantilla = { ruta, mtime: mtimeMs, html }
  }
  return plantilla.html
}

// HTML de la página pedida: { estado, indexar, html }
async function paginaHtml(req, rutaIndex) {
  const html = leerPlantilla(rutaIndex)
  let pagina
  try {
    pagina = await describirPagina(req)
  } catch (error) {
    console.error(`⚠ SEO: no se pudo preparar ${req.path}: ${error.message}`)
    pagina = { indexar: true, estado: 200, titulo: `${MARCA} · ${TITULO_PORTADA}` }
  }
  const cabecera = etiquetas(pagina).map((l) => `    ${l}`).join('\n')
  return {
    estado: pagina.estado || 200,
    indexar: pagina.indexar,
    // Con función: un "$" en los textos del negocio se inserta tal cual (no como patrón de reemplazo)
    html: html.replace(/<\/head>/i, () => `${cabecera}\n  </head>`)
  }
}

function robots(req) {
  const base = urlBase(req)
  return ['User-agent: *', 'Allow: /', 'Disallow: /api/', '', `Sitemap: ${base}/sitemap.xml`, ''].join('\n')
}

// Mapa del sitio para Google: portada, catálogo, cotizar y cada producto visible en la web
async function sitemap(req) {
  const base = urlBase(req)
  const productos = baseLista()
    ? await Product.find(Product.VISIBLES_WEB).select('_id updatedAt createdAt').sort({ destacado: -1, nombre: 1 }).lean()
    : []
  const fecha = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null)
  const urls = [
    { loc: `${base}/` },
    { loc: `${base}/catalogo` },
    { loc: `${base}/cotizar` },
    ...productos.map((p) => ({ loc: `${base}/catalogo/${p._id}`, lastmod: fecha(p.updatedAt || p.createdAt) }))
  ]
  const filas = urls.map((u) => `  <url><loc>${escapar(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`)
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${filas.join('\n')}\n</urlset>\n`
}

module.exports = { paginaHtml, robots, sitemap, describirPagina, recortar }
