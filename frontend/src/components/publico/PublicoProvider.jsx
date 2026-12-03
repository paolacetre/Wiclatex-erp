import { useCallback, useEffect, useMemo, useState } from 'react'
import { PublicoContext } from '../../contexts/PublicoContext'
import { obtenerSitio } from '../../services/publico'

const CLAVE_LISTA = 'wx-mi-cotizacion'

// Mientras carga (o si falla) la web se ve con estos valores neutros
const SITIO_BASE = {
  empresa: { nombre: 'WICLATEX' },
  redes: {},
  web: {
    titulo: 'Innovación en telas de punto',
    subtitulo: 'Maquinaria y accesorios para tejido de punto, con instalación, mantenimiento y capacitación.',
    quienes_somos: '',
    servicios: [],
    mostrar_precios: true
  }
}

function leerLista() {
  try {
    const l = JSON.parse(localStorage.getItem(CLAVE_LISTA) || '[]')
    return Array.isArray(l) ? l.filter((x) => x && x._id && x.nombre) : []
  } catch {
    return []
  }
}

export default function PublicoProvider({ children }) {
  const [sitio, setSitio] = useState(SITIO_BASE)
  const [sitioCargado, setSitioCargado] = useState(false)
  const [lista, setLista] = useState(leerLista)
  const [mensajeWhatsApp, setMensajeWhatsApp] = useState('')

  useEffect(() => {
    obtenerSitio()
      .then((s) => setSitio({ ...SITIO_BASE, ...s, web: { ...SITIO_BASE.web, ...s.web } }))
      .catch(() => {})
      .finally(() => setSitioCargado(true))
  }, [])

  useEffect(() => {
    localStorage.setItem(CLAVE_LISTA, JSON.stringify(lista))
  }, [lista])

  // producto: { _id, nombre, imagenes, codigo_producto }
  const agregar = useCallback((producto, cantidad = 1) => {
    setLista((l) => {
      const existe = l.find((x) => x._id === producto._id)
      if (existe) return l.map((x) => (x._id === producto._id ? { ...x, cantidad: Math.min(x.cantidad + cantidad, 999) } : x))
      return [...l, { _id: producto._id, nombre: producto.nombre, imagen: producto.imagenes?.[0] || null, codigo: producto.codigo_producto || null, cantidad }]
    })
  }, [])

  const cambiarCantidad = useCallback((id, cantidad) => {
    const n = Math.min(Math.max(parseInt(cantidad, 10) || 1, 1), 999)
    setLista((l) => l.map((x) => (x._id === id ? { ...x, cantidad: n } : x)))
  }, [])

  const quitar = useCallback((id) => setLista((l) => l.filter((x) => x._id !== id)), [])
  const vaciar = useCallback(() => setLista([]), [])

  const valor = useMemo(
    () => ({
      sitio,
      sitioCargado,
      lista,
      totalUnidades: lista.reduce((s, x) => s + x.cantidad, 0),
      enLista: (id) => lista.some((x) => x._id === id),
      agregar,
      cambiarCantidad,
      quitar,
      vaciar,
      mensajeWhatsApp,
      setMensajeWhatsApp
    }),
    [sitio, sitioCargado, lista, agregar, cambiarCantidad, quitar, vaciar, mensajeWhatsApp]
  )

  return <PublicoContext.Provider value={valor}>{children}</PublicoContext.Provider>
}
