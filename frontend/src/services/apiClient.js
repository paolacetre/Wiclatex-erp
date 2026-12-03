import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api'

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const SIN_CONEXION =
  'No hay conexión con el servidor. Verifica que el backend esté encendido (puerto 3003) e inténtalo de nuevo.'

// Texto para mostrar al usuario: el mensaje del backend, el de "sin conexión" o uno por defecto
export function textoError(err, porDefecto = 'Ocurrió un error inesperado') {
  if (err?.response?.data?.error) return err.response.data.error
  if (err?.sinConexion) return SIN_CONEXION
  return porDefecto
}

apiClient.interceptors.response.use(
  (response) => {
    // La API siempre responde JSON. Si llega una página HTML, la petición no llegó al backend
    // (p. ej. el servidor de la página se inició antes de configurar el proxy /api): es "sin conexión".
    if (String(response.headers?.['content-type'] || '').includes('text/html')) {
      const error = new Error(SIN_CONEXION)
      error.sinConexion = true
      error.config = response.config
      return Promise.reject(error)
    }
    return response.data
  },
  (error) => {
    // Sin respuesta, o un 5xx que no viene de nuestra API (que siempre responde { error }):
    // el backend está apagado o no se alcanza (proxy de Vite en desarrollo, 502 del hosting en producción)
    const r = error.response
    const noEsNuestraApi = r && r.status >= 500 && !(r.data && typeof r.data === 'object' && 'error' in r.data)
    if ((!r || noEsNuestraApi) && error.code !== 'ERR_CANCELED') {
      error.sinConexion = true
      error.message = SIN_CONEXION
    }
    // Un 401 en /auth/* (p. ej. contraseña incorrecta) es una respuesta normal del formulario:
    // solo se cierra la sesión cuando el token guardado dejó de ser válido.
    const esAuth = String(error.config?.url || '').startsWith('/auth/')
    if (error.response?.status === 401 && !esAuth) {
      localStorage.removeItem('token')
      localStorage.removeItem('usuario')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
