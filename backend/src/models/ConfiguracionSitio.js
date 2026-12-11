const mongoose = require('mongoose')

// Datos del negocio y textos de la página web. Hay un solo documento (clave: 'sitio').
// Todo se edita desde el sistema (Configuración); aquí solo hay valores neutros por defecto.
const SERVICIOS_DEFECTO = [
  { titulo: 'Venta de maquinaria', texto: 'Máquinas y accesorios para tejido de punto.' },
  { titulo: 'Instalación', texto: 'Instalamos y dejamos funcionando tu máquina en tu planta.' },
  { titulo: 'Mantenimiento', texto: 'Mantenimiento preventivo y correctivo para que tu producción no pare.' },
  { titulo: 'Capacitación', texto: 'Formación para tus operarios en el manejo de las máquinas.' }
]

const texto = { type: String, trim: true, default: '' }

const configuracionSchema = new mongoose.Schema(
  {
    clave: { type: String, default: 'sitio', unique: true },
    empresa: {
      nombre: { type: String, trim: true, default: 'WICLATEX' },
      razon_social: texto,
      nit: texto,
      telefono: texto,
      whatsapp: texto,
      email: texto,
      direccion: texto,
      ciudad: texto,
      horario: texto
    },
    redes: {
      facebook: texto,
      instagram: texto,
      tiktok: texto,
      youtube: texto
    },
    web: {
      titulo: { type: String, trim: true, default: 'Innovación en telas de punto' },
      subtitulo: {
        type: String,
        trim: true,
        default: 'Maquinaria y accesorios para tejido de punto, con instalación, mantenimiento y capacitación.'
      },
      quienes_somos: texto,
      servicios: {
        type: [{ _id: false, titulo: texto, texto }],
        default: () => SERVICIOS_DEFECTO.map((s) => ({ ...s }))
      },
      mostrar_precios: { type: Boolean, default: true }
    },
    // Google y redes sociales (ver services/seo.js)
    seo: {
      descripcion: texto, // si está vacía se usa web.subtitulo
      google_verificacion: texto // código de Google Search Console (método "Etiqueta HTML")
    },
    cotizacion: {
      iva_porcentaje: { type: Number, default: 19, min: 0, max: 100 },
      validez_dias: { type: Number, default: 15, min: 1, max: 365 },
      condiciones: {
        type: String,
        trim: true,
        default: 'Precios en pesos colombianos (COP). Cotización sujeta a disponibilidad de inventario.'
      }
    },
    actualizado_por: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: { createdAt: false, updatedAt: 'updatedAt' }, collection: 'configuracion' }
)

// Devuelve la configuración; la crea con los valores por defecto la primera vez
configuracionSchema.statics.obtener = async function () {
  return this.findOneAndUpdate(
    { clave: 'sitio' },
    { $setOnInsert: { clave: 'sitio' } },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true }
  )
}

module.exports = mongoose.model('ConfiguracionSitio', configuracionSchema)
module.exports.SERVICIOS_DEFECTO = SERVICIOS_DEFECTO
