import apiClient from './apiClient'

export async function obtenerProductos() {
  return apiClient.get('/products')
}

export async function obtenerProducto(id) {
  return apiClient.get(`/products/${id}`)
}

export async function crearProducto(datos) {
  return apiClient.post('/products', datos)
}

export async function actualizarProducto(id, datos) {
  return apiClient.put(`/products/${id}`, datos)
}

export async function desactivarProducto(id) {
  return apiClient.delete(`/products/${id}`)
}
