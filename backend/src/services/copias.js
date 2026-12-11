// Copias de seguridad de la base de datos (el plan gratis de MongoDB Atlas no las incluye).
//
// Una copia = todas las colecciones (documentos e índices) en un archivo .json.gz, en formato EJSON
// (conserva los ObjectId, las fechas y los tipos de número). Se guarda PRIVADA en Cloudinary
// (solo se descarga con la clave del sistema); si Cloudinary no está configurado, en backend/copias.
// Se hace sola una vez al día mientras el servidor esté encendido y se conservan las últimas
// COPIAS_CONSERVAR (14 por defecto). Para restaurar: npm run restaurar-copia (ver src/scripts/restaurarCopia.js).
const fs = require('fs/promises')
const path = require('path')
const zlib = require('zlib')
const { promisify } = require('util')
const mongoose = require('mongoose')
const { cloudinary, nubeConfigurada } = require('../utils/nube')

const { EJSON } = mongoose.mongo.BSON
const gzip = promisify(zlib.gzip)

const FORMATO = 'wiclatex-copia'
const HORA = 60 * 60 * 1000
const CADA_MS = 24 * HORA
const MARGEN_MS = 30 * 60 * 1000 // con revisiones cada hora, la copia sale más o menos a la misma hora cada día
const REVISAR_CADA_MS = HORA
const NOMBRE_VALIDO = /^\d{4}-\d{2}-\d{2}_\d{6}\.json\.gz$/
const CARPETA_LOCAL = path.join(__dirname, '..', '..', 'copias')

const automaticas = () => !/^(no|false|0)$/i.test(String(process.env.COPIAS_AUTOMATICAS || '').trim())
const conservar = () => {
  const n = Number(process.env.COPIAS_CONSERVAR)
  return Number.isInteger(n) && n >= 3 && n <= 90 ? n : 14
}
const destino = () => (nubeConfigurada() ? 'nube' : 'local')
const explicar = (e) => e?.message || e?.error?.message || String(e)

// Cada base de datos tiene su propia carpeta: una copia de una base de prueba nunca borra las de la real
function nombreBase() {
  const nombre = mongoose.connection.db?.databaseName
  if (!nombre || !/^[\w-]+$/.test(nombre)) throw new Error('La base de datos no está conectada')
  return nombre
}
const carpetaNube = () => `wiclatex/copias/${nombreBase()}`
const carpetaLocal = () => path.join(CARPETA_LOCAL, nombreBase())

// "2026-12-11_073015.json.gz" con la hora de Colombia (así se ordenan por fecha)
function nombreCopia(fecha) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Bogota',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    })
      .formatToParts(fecha)
      .map((x) => [x.type, x.value])
  )
  return `${p.year}-${p.month}-${p.day}_${p.hour}${p.minute}${p.second}.json.gz`
}

async function exportar() {
  const db = mongoose.connection.db
  const nombres = (await db.listCollections({}, { nameOnly: true }).toArray())
    .filter((c) => (!c.type || c.type === 'collection') && !c.name.startsWith('system.'))
    .map((c) => c.name)
    .sort()
  const colecciones = {}
  let documentos = 0
  for (const nombre of nombres) {
    const coleccion = db.collection(nombre)
    const [docs, indices] = await Promise.all([coleccion.find({}).toArray(), coleccion.indexes().catch(() => [])])
    colecciones[nombre] = { documentos: docs, indices: indices.filter((i) => i.name !== '_id_') }
    documentos += docs.length
  }
  const copia = { formato: FORMATO, version: 1, aplicacion: 'WICLATEX ERP', base: db.databaseName, creada: new Date(), colecciones }
  const datos = await gzip(Buffer.from(EJSON.stringify(copia, { relaxed: false })))
  return { datos, documentos, colecciones: nombres.length }
}

// ── Dónde se guardan ─────────────────────────────────
const NUBE = { resource_type: 'raw', type: 'authenticated' } // "authenticated": privado, sin enlace público

function subir(publicId, datos) {
  return new Promise((resolve, reject) => {
    const flujo = cloudinary.uploader.upload_stream({ ...NUBE, public_id: publicId, overwrite: false }, (error, r) =>
      error ? reject(error) : resolve(r)
    )
    flujo.end(datos)
  })
}

async function guardar(nombre, datos) {
  if (destino() === 'nube') return subir(`${carpetaNube()}/${nombre}`, datos)
  await fs.mkdir(carpetaLocal(), { recursive: true })
  await fs.writeFile(path.join(carpetaLocal(), nombre), datos, { flag: 'wx' })
}

// Copias guardadas, de la más nueva a la más vieja: [{ nombre, bytes, creada }]
async function listarCopias() {
  let copias
  if (destino() === 'nube') {
    const r = await cloudinary.api.resources({ ...NUBE, prefix: `${carpetaNube()}/`, max_results: 500 })
    copias = r.resources.map((x) => ({ nombre: x.public_id.split('/').pop(), bytes: x.bytes, creada: new Date(x.created_at) }))
  } else {
    const archivos = await fs.readdir(carpetaLocal()).catch((e) => (e.code === 'ENOENT' ? [] : Promise.reject(e)))
    copias = await Promise.all(
      archivos
        .filter((n) => NOMBRE_VALIDO.test(n))
        .map(async (n) => {
          const s = await fs.stat(path.join(carpetaLocal(), n))
          return { nombre: n, bytes: s.size, creada: s.mtime }
        })
    )
  }
  return copias.filter((c) => NOMBRE_VALIDO.test(c.nombre)).sort((a, b) => b.nombre.localeCompare(a.nombre))
}

async function leerCopia(nombre) {
  if (!NOMBRE_VALIDO.test(nombre)) throw Object.assign(new Error('Nombre de copia inválido'), { status: 400 })
  if (destino() === 'local') {
    return fs.readFile(path.join(carpetaLocal(), nombre)).catch((e) => {
      throw e.code === 'ENOENT' ? Object.assign(new Error('Esa copia ya no existe'), { status: 404 }) : e
    })
  }
  // Enlace firmado de la API de Cloudinary, válido 5 minutos; no sale del servidor
  const enlace = cloudinary.utils.private_download_url(`${carpetaNube()}/${nombre}`, '', {
    ...NUBE,
    expires_at: Math.floor(Date.now() / 1000) + 300
  })
  const r = await fetch(enlace)
  if (r.status === 404) throw Object.assign(new Error('Esa copia ya no existe'), { status: 404 })
  if (!r.ok) throw new Error(`Cloudinary respondió ${r.status} al descargar la copia`)
  return Buffer.from(await r.arrayBuffer())
}

// Borra las copias más viejas y deja las últimas conservar()
async function podar() {
  const sobran = (await listarCopias()).slice(conservar())
  if (!sobran.length) return 0
  if (destino() === 'nube') {
    await cloudinary.api.delete_resources(sobran.map((c) => `${carpetaNube()}/${c.nombre}`), NUBE)
  } else {
    await Promise.all(sobran.map((c) => fs.unlink(path.join(carpetaLocal(), c.nombre))))
  }
  return sobran.length
}

// ── Hacer una copia ──────────────────────────────────
const estado = { ultimaOk: null, ultimoError: null, revisada: false }
let enCurso = null

async function hacerCopia(motivo) {
  try {
    if (mongoose.connection.readyState !== 1) throw new Error('La base de datos no está conectada')
    const creada = new Date()
    const { datos, documentos, colecciones } = await exportar()
    const nombre = nombreCopia(creada)
    await guardar(nombre, datos)
    estado.ultimaOk = creada
    estado.ultimoError = null
    let borradas = 0
    try {
      borradas = await podar()
    } catch (e) {
      console.error(`⚠ Copia guardada, pero no se pudieron borrar las copias viejas: ${explicar(e)}`)
    }
    return { nombre, bytes: datos.length, documentos, colecciones, creada, destino: destino(), motivo, borradas }
  } catch (e) {
    estado.ultimoError = { fecha: new Date(), mensaje: explicar(e) }
    throw e
  }
}

// Si ya hay una copia en curso, se espera esa misma (nunca dos a la vez)
function crearCopia({ motivo = 'manual' } = {}) {
  if (!enCurso) enCurso = hacerCopia(motivo).finally(() => { enCurso = null })
  return enCurso
}

async function revisar() {
  try {
    if (!automaticas() || mongoose.connection.readyState !== 1 || enCurso) return
    if (!estado.revisada) {
      // Al arrancar: ¿cuándo fue la última copia guardada?
      const [ultima] = await listarCopias()
      estado.revisada = true
      if (ultima && (!estado.ultimaOk || ultima.creada > estado.ultimaOk)) estado.ultimaOk = ultima.creada
    }
    if (estado.ultimaOk && Date.now() - estado.ultimaOk.getTime() < CADA_MS - MARGEN_MS) return
    const r = await crearCopia({ motivo: 'automática' })
    console.log(
      `✓ Copia de seguridad ${r.nombre}: ${r.documentos} registros, ${Math.ceil(r.bytes / 1024)} KB, ` +
        `${r.destino === 'nube' ? 'guardada en Cloudinary' : `guardada en ${carpetaLocal()}`}`
    )
  } catch (e) {
    if (!estado.ultimoError || Date.now() - estado.ultimoError.fecha.getTime() > 60000) {
      estado.ultimoError = { fecha: new Date(), mensaje: explicar(e) }
    }
    console.error(`⚠ No se pudo hacer la copia de seguridad: ${explicar(e)}`)
  }
}

function iniciarCopias() {
  if (!automaticas()) {
    console.log('ℹ Copias de seguridad automáticas desactivadas (COPIAS_AUTOMATICAS=no)')
    return
  }
  setTimeout(revisar, 90 * 1000) // poco después de arrancar, cuando ya hay base de datos
  setInterval(revisar, REVISAR_CADA_MS)
}

// Falla pendiente (la última copia falló y no ha habido una buena después)
const errorPendiente = () =>
  estado.ultimoError && (!estado.ultimaOk || estado.ultimoError.fecha > estado.ultimaOk) ? estado.ultimoError : null

async function estadoCopias() {
  let copias = []
  let errorLista = null
  try {
    copias = await listarCopias()
    if (copias[0] && (!estado.ultimaOk || copias[0].creada > estado.ultimaOk)) estado.ultimaOk = copias[0].creada
  } catch (e) {
    errorLista = explicar(e)
  }
  return {
    automaticas: automaticas(),
    destino: destino(),
    conservar: conservar(),
    cada_horas: CADA_MS / HORA,
    ultima_ok: estado.ultimaOk,
    ultimo_error: errorPendiente(),
    error_lista: errorLista,
    copias
  }
}

// Para las alertas del administrador (sin consultar la nube: usa lo que ya se sabe)
function alertaCopia() {
  const error = automaticas() && errorPendiente()
  if (!error) return null
  return {
    id: 'copia-seguridad',
    tipo: 'sistema',
    nivel: 'critica',
    titulo: 'No se pudo hacer la copia de seguridad',
    detalle: `${error.mensaje}. Se volverá a intentar cada hora; también puedes hacerla desde Configuración.`,
    fecha: null,
    enlace: '/configuracion'
  }
}

module.exports = {
  FORMATO,
  NOMBRE_VALIDO,
  crearCopia,
  listarCopias,
  leerCopia,
  estadoCopias,
  alertaCopia,
  iniciarCopias,
  revisar,
  explicar,
  nombreCopia
}
