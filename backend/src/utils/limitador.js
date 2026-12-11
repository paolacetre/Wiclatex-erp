// Límite de intentos por clave (IP, correo...) dentro de una ventana de tiempo.
// Se guarda en memoria: basta para un solo servidor. Si el servidor se reinicia, los contadores empiezan de cero.

const MAX_CLAVES = 5000

function crearLimitador({ ventanaMs, maximo }) {
  const registros = new Map()

  const vigentes = (clave, ahora = Date.now()) =>
    (registros.get(clave) || []).filter((t) => ahora - t < ventanaMs)

  // Evita que la memoria crezca sin fin: primero se borran las claves vencidas
  const podar = () => {
    if (registros.size <= MAX_CLAVES) return
    for (const clave of registros.keys()) {
      if (!vigentes(clave).length) registros.delete(clave)
    }
    if (registros.size > MAX_CLAVES) registros.clear()
  }

  return {
    bloqueado: (clave) => vigentes(clave).length >= maximo,
    contar(clave) {
      const lista = vigentes(clave)
      lista.push(Date.now())
      registros.set(clave, lista)
      podar()
    },
    limpiar: (clave) => registros.delete(clave),
    // Minutos que faltan para que se libere un intento (para el mensaje al usuario)
    minutosRestantes(clave) {
      const lista = vigentes(clave)
      if (!lista.length) return 0
      return Math.max(1, Math.ceil((lista[0] + ventanaMs - Date.now()) / 60000))
    }
  }
}

const minutos = (n) => `${n} ${n === 1 ? 'minuto' : 'minutos'}`

// Middleware que cuenta cada petición por IP. `mensaje` recibe los minutos de espera.
function limitarPorIp({ ventanaMs, maximo, mensaje }) {
  const limitador = crearLimitador({ ventanaMs, maximo })
  return (req, res, next) => {
    if (limitador.bloqueado(req.ip)) {
      const espera = limitador.minutosRestantes(req.ip)
      res.setHeader('Retry-After', String(espera * 60))
      return res.status(429).json({ error: mensaje(minutos(espera)) })
    }
    limitador.contar(req.ip)
    next()
  }
}

module.exports = { crearLimitador, limitarPorIp, minutos }
