import apiClient from './apiClient'

export async function obtenerClientes() {
  return apiClient.get('/clients')
}

export async function obtenerCliente(id) {
  return apiClient.get(`/clients/${id}`)
}

export async function crearCliente(datos) {
  return apiClient.post('/clients', datos)
}

export async function actualizarCliente(id, datos) {
  return apiClient.put(`/clients/${id}`, datos)
}

export async function desactivarCliente(id) {
  return apiClient.delete(`/clients/${id}`)
}
