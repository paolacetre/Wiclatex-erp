// Enlaces para contactar al cliente desde el celular (Colombia: +57)

const soloDigitos = (t) => String(t || '').replace(/\D/g, '')

// Número internacional sin "+": 3001234567 → 573001234567
function internacional(telefono) {
  const d = soloDigitos(telefono)
  if (!d) return null
  if (d.length === 10 && d.startsWith('3')) return `57${d}` // celular colombiano
  if (d.length === 12 && d.startsWith('57')) return d
  return d
}

export function enlaceLlamar(telefono) {
  const n = internacional(telefono)
  return n ? `tel:+${n}` : null
}

// WhatsApp solo para celulares (los fijos no tienen WhatsApp normalmente)
export function enlaceWhatsApp(telefono, mensaje = '') {
  const n = internacional(telefono)
  if (!n || !/^573\d{9}$/.test(n)) return null
  return `https://wa.me/${n}${mensaje ? `?text=${encodeURIComponent(mensaje)}` : ''}`
}

export function enlaceMapa(...partes) {
  const texto = partes.filter(Boolean).join(', ')
  if (!texto) return null
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${texto}, Colombia`)}`
}
