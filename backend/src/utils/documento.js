// Documentos de identificación usados en Colombia
const TIPOS_DOCUMENTO = ['NIT', 'Cédula de ciudadanía', 'Cédula de extranjería', 'Pasaporte']

// Pesos oficiales de la DIAN para el dígito de verificación, de derecha a izquierda
const PESOS_DIAN = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71]

function calcularDV(nit) {
  const digitos = String(nit).split('').reverse()
  const suma = digitos.reduce((s, d, i) => s + Number(d) * PESOS_DIAN[i], 0)
  const residuo = suma % 11
  return String(residuo > 1 ? 11 - residuo : residuo)
}

const errorValidacion = (mensaje) => Object.assign(new Error(mensaje), { name: 'ValidationError' })

// Limpia el número según el tipo y, si es NIT, calcula o verifica el dígito de verificación.
// Acepta "900.123.456-7", "900123456-7" o "900123456".
function normalizarDocumento(tipo, numero) {
  const crudo = String(numero || '').trim()
  if (!crudo) throw errorValidacion('El número de documento es obligatorio')

  if (tipo === 'Pasaporte') {
    const limpio = crudo.replace(/[\s.-]/g, '').toUpperCase()
    if (!/^[A-Z0-9]{5,20}$/.test(limpio)) throw errorValidacion('El pasaporte solo puede tener letras y números')
    return { numero_documento: limpio, digito_verificacion: undefined }
  }

  const sinPuntos = crudo.replace(/[\s.,]/g, '')

  if (tipo === 'NIT') {
    const [base, dv, ...resto] = sinPuntos.split('-')
    if (resto.length || !/^\d{6,15}$/.test(base) || (dv !== undefined && !/^\d$/.test(dv))) {
      throw errorValidacion('El NIT debe tener solo números, con o sin dígito de verificación (ej.: 900123456-7)')
    }
    const calculado = calcularDV(base)
    if (dv !== undefined && dv !== calculado) {
      throw errorValidacion(`El dígito de verificación no corresponde: para el NIT ${base} es ${calculado}`)
    }
    return { numero_documento: base, digito_verificacion: calculado }
  }

  if (!/^\d{4,15}$/.test(sinPuntos)) throw errorValidacion('El número de documento solo debe tener números')
  return { numero_documento: sinPuntos, digito_verificacion: undefined }
}

module.exports = { TIPOS_DOCUMENTO, calcularDV, normalizarDocumento }
