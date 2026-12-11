import apiClient from './apiClient'

// Largo mínimo de las contraseñas nuevas (igual que en el backend)
export const MIN_PASSWORD = 8

export async function login(email, password) {
  return apiClient.post('/auth/login', { email, password })
}

export async function solicitarRecuperacion(email) {
  return apiClient.post('/auth/olvide', { email })
}

export async function restablecerPassword(token, password) {
  return apiClient.post('/auth/restablecer', { token, password })
}
