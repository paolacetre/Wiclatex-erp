import { useContext } from 'react'
import { PublicoContext } from '../contexts/PublicoContext'

export function usePublico() {
  const context = useContext(PublicoContext)
  if (!context) throw new Error('usePublico debe usarse dentro de PublicoProvider')
  return context
}
