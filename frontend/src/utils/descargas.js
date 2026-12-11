import apiClient from '../services/apiClient'

// Pide un archivo al servidor como Blob (PDF, copia de seguridad...)
export async function obtenerArchivo(ruta) {
  try {
    return await apiClient.get(ruta, { responseType: 'blob' })
  } catch (err) {
    // Con responseType "blob" el mensaje de error del servidor también llega como Blob
    const data = err.response?.data
    if (data instanceof Blob) {
      try {
        err.response.data = JSON.parse(await data.text())
      } catch {
        /* sin mensaje legible */
      }
    }
    throw err
  }
}

// Guarda el Blob en Descargas con ese nombre
export function descargar(blob, nombre) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nombre
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}
