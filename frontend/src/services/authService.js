import apiClient from './apiClient'

export async function login(email, password) {
  return apiClient.post('/auth/login', { email, password })
}

export async function registro(nombre, email, password) {
  return apiClient.post('/auth/registro', { nombre, email, password })
}

export async function solicitarRecuperacion(email) {
  return apiClient.post('/auth/olvide', { email })
}

export async function restablecerPassword(token, password) {
  return apiClient.post('/auth/restablecer', { token, password })
}
