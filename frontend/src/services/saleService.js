import apiClient from './apiClient'

export async function obtenerVentas() {
  return apiClient.get('/sales')
}

export async function obtenerVenta(id) {
  return apiClient.get(`/sales/${id}`)
}

export async function crearVenta(datos) {
  return apiClient.post('/sales', datos)
}

export async function actualizarVenta(id, datos) {
  return apiClient.put(`/sales/${id}`, datos)
}
