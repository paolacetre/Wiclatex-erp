// API de la página web pública (sin sesión): /api/publico/...
import axios from 'axios'

const API = import.meta.env.VITE_API_URL || '/api'
const publico = axios.create({ baseURL: `${API}/publico` })

const SIN_SERVICIO = 'No pudimos conectarnos en este momento. Revisa tu conexión e inténtalo de nuevo.'

publico.interceptors.response.use(
  (r) => {
    if (String(r.headers?.['content-type'] || '').includes('text/html')) {
      return Promise.reject(Object.assign(new Error(SIN_SERVICIO), { sinConexion: true }))
    }
    return r.data
  },
  (error) => {
    if (!error.response || (error.response.status >= 500 && !error.response.data?.error)) error.sinConexion = true
    return Promise.reject(error)
  }
)

export function textoErrorPublico(err, porDefecto = 'Ocurrió un error inesperado') {
  if (err?.response?.data?.error) return err.response.data.error
  if (err?.sinConexion) return SIN_SERVICIO
  return porDefecto
}

export const obtenerSitio = () => publico.get('/sitio')
export const obtenerCatalogo = () => publico.get('/catalogo')
export const obtenerProducto = (id) => publico.get(`/catalogo/${id}`)
export const enviarSolicitud = (datos) => publico.post('/solicitudes', datos)
