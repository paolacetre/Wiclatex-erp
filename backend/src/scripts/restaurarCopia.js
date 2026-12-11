// Restaura una copia de seguridad (.json.gz descargada desde Configuración → Copias de seguridad).
//
//   npm run restaurar-copia -- <archivo.json.gz>
//       Crea una base NUEVA "<base>_rest_<fecha>" en el mismo Atlas. No toca la base en uso:
//       sirve para revisar la copia o recuperar algo puntual.
//
//   npm run restaurar-copia -- <archivo.json.gz> --base <nombre>
//       Restaura en la base <nombre>, solo si está vacía.
//
//   npm run restaurar-copia -- <archivo.json.gz> --base <nombre> --reemplazar
//       BORRA en <nombre> las colecciones que trae la copia y las reemplaza por las de la copia.
//       Detén el servidor antes (start.bat) para que nadie guarde cambios mientras tanto.
const path = require('path')
const fs = require('fs')
const zlib = require('zlib')
require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true })
const mongoose = require('mongoose')

const { EJSON } = mongoose.mongo.BSON
const FORMATO = 'wiclatex-copia'
const LOTE = 1000

function leerArgumentos(argv) {
  const args = { archivo: null, base: null, reemplazar: false, ayuda: false }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--base') args.base = argv[++i]
    else if (a === '--reemplazar') args.reemplazar = true
    else if (a === '--ayuda' || a === '-h' || a === '--help') args.ayuda = true
    else if (!a.startsWith('--') && !args.archivo) args.archivo = a
    else throw new Error(`Opción desconocida: ${a}`)
  }
  return args
}

const dos = (n) => String(n).padStart(2, '0')
const MAX_NOMBRE_BASE = 38 // límite de MongoDB Atlas
const sello = (d = new Date()) => `${String(d.getFullYear()).slice(2)}${dos(d.getMonth() + 1)}${dos(d.getDate())}_${dos(d.getHours())}${dos(d.getMinutes())}`

function leerCopia(archivo) {
  let texto
  try {
    texto = zlib.gunzipSync(fs.readFileSync(archivo)).toString('utf8')
  } catch (e) {
    throw new Error(e.code === 'ENOENT' ? `No encuentro el archivo ${archivo}` : `El archivo no es una copia válida (${e.message})`)
  }
  const copia = EJSON.parse(texto, { relaxed: false })
  if (copia?.formato !== FORMATO || !copia.colecciones || typeof copia.colecciones !== 'object') {
    throw new Error('El archivo no es una copia de seguridad de WICLATEX')
  }
  return copia
}

async function main() {
  const args = leerArgumentos(process.argv.slice(2))
  if (args.ayuda || !args.archivo) {
    console.log(fs.readFileSync(__filename, 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'))
    process.exitCode = args.archivo ? 0 : 1
    return
  }
  if (!process.env.MONGO_URI) throw new Error('Falta MONGO_URI en backend/.env')

  const copia = leerCopia(args.archivo)
  const nombres = Object.keys(copia.colecciones).sort()
  const total = nombres.reduce((s, n) => s + copia.colecciones[n].documentos.length, 0)
  console.log(`\nCopia de la base "${copia.base}" del ${new Date(copia.creada).toLocaleString('es-CO')}`)
  console.log(`${nombres.length} colecciones, ${total} registros\n`)

  if (args.reemplazar && !args.base) throw new Error('--reemplazar necesita --base <nombre> (la base que se va a reemplazar)')
  // Ej.: "wilclatex_rest_261211_0730"
  const destino = args.base || `${String(copia.base).slice(0, 16).replace(/[_-]+$/, '')}_rest_${sello()}`
  if (!/^[\w-]+$/.test(destino) || destino.length > MAX_NOMBRE_BASE) {
    throw new Error(`Nombre de base inválido: "${destino}" (solo letras, números, _ o -, y máximo ${MAX_NOMBRE_BASE} caracteres)`)
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: destino, serverSelectionTimeoutMS: 15000 })
  const db = mongoose.connection.db
  if (db.databaseName !== destino) throw new Error(`Me conecté a "${db.databaseName}" y no a "${destino}": me detengo`)

  const existentes = (await db.listCollections({}, { nameOnly: true }).toArray()).map((c) => c.name).filter((n) => !n.startsWith('system.'))
  const conDatos = []
  for (const n of existentes) if (await db.collection(n).estimatedDocumentCount()) conDatos.push(n)
  if (conDatos.length && !args.reemplazar) {
    throw new Error(
      `La base "${destino}" ya tiene datos (${conDatos.join(', ')}).\n` +
        '  Para no borrar nada por error, no restauro encima. Opciones:\n' +
        '  - Sin --base: se crea una base nueva con la copia.\n' +
        `  - Con --base ${destino} --reemplazar: se reemplazan las colecciones de la copia (detén el servidor antes).`
    )
  }

  console.log(`Restaurando en la base "${destino}"${args.reemplazar ? ' (reemplazando)' : ''}...`)
  for (const nombre of nombres) {
    const { documentos = [], indices = [] } = copia.colecciones[nombre]
    // Si ya existía (vacía, o con --reemplazar) se borra y se crea de nuevo, con sus índices de la copia
    if (existentes.includes(nombre)) await db.collection(nombre).drop()
    const coleccion = await db.createCollection(nombre)
    for (let i = 0; i < documentos.length; i += LOTE) await coleccion.insertMany(documentos.slice(i, i + LOTE), { ordered: true })
    for (const indice of indices) {
      const { key, v, ns, ...opciones } = indice // eslint-disable-line no-unused-vars
      try {
        await coleccion.createIndex(key, opciones)
      } catch (e) {
        console.log(`  ⚠ ${nombre}: no se pudo crear el índice ${indice.name} (${e.message})`)
      }
    }
    console.log(`  ✓ ${nombre}: ${documentos.length} registros`)
  }

  console.log(`\n✓ Copia restaurada en la base "${destino}".`)
  if (!args.base) {
    console.log('  La base en uso NO se tocó. Para trabajar con la restaurada, cambia en backend/.env el nombre')
    console.log(`  de la base dentro de MONGO_URI por "${destino}" y reinicia el servidor.`)
  }
}

main()
  .catch((e) => {
    console.error(`\n✗ ${e.message}\n`)
    process.exitCode = 1
  })
  .finally(() => mongoose.disconnect())
