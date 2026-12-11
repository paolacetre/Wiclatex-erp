// Modo claro / oscuro.
// La preferencia ('auto' | 'claro' | 'oscuro') se guarda en este celular o navegador;
// 'auto' sigue la configuración del sistema. index.html aplica el tema antes de dibujar la página
// (sin destello blanco) y este módulo lo mantiene al día. Los colores están en styles/App.css.
import { useSyncExternalStore } from 'react'

const CLAVE = 'tema'
const EVENTO = 'wx-tema'
const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)')

function leerPreferencia() {
  try {
    const valor = localStorage.getItem(CLAVE)
    return valor === 'claro' || valor === 'oscuro' ? valor : 'auto'
  } catch {
    return 'auto'
  }
}

const temaDelSistema = () => (sistemaOscuro.matches ? 'oscuro' : 'claro')
const temaEfectivo = (preferencia) => (preferencia === 'auto' ? temaDelSistema() : preferencia)

function aplicar() {
  document.documentElement.dataset.tema = temaEfectivo(leerPreferencia())
  window.dispatchEvent(new Event(EVENTO))
}

export function cambiarPreferenciaTema(preferencia) {
  try {
    if (preferencia === 'auto') localStorage.removeItem(CLAVE)
    else localStorage.setItem(CLAVE, preferencia)
  } catch {
    // Navegación privada sin almacenamiento: el cambio dura hasta recargar
  }
  aplicar()
}

// En 'auto' sigue al sistema al instante; y entre pestañas abiertas
sistemaOscuro.addEventListener('change', aplicar)
window.addEventListener('storage', (e) => {
  if (e.key === CLAVE) aplicar()
})

function suscribir(avisar) {
  window.addEventListener(EVENTO, avisar)
  return () => window.removeEventListener(EVENTO, avisar)
}

const instantanea = () => `${leerPreferencia()}|${document.documentElement.dataset.tema || temaEfectivo(leerPreferencia())}`

export function useTema() {
  const [preferencia, tema] = useSyncExternalStore(suscribir, instantanea).split('|')
  return {
    preferencia,
    tema,
    oscuro: tema === 'oscuro',
    cambiar: cambiarPreferenciaTema,
    // Botón sol/luna: si el resultado coincide con el sistema, vuelve a "automático"
    alternar() {
      const nuevo = tema === 'oscuro' ? 'claro' : 'oscuro'
      cambiarPreferenciaTema(nuevo === temaDelSistema() ? 'auto' : nuevo)
    }
  }
}
