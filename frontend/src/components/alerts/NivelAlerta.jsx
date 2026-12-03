import { NIVELES } from './alertas'

// Nivel con ícono + texto: el color nunca es la única señal
export default function NivelAlerta({ nivel }) {
  const n = NIVELES[nivel] || NIVELES.info
  return (
    <span className={`nivel nivel-${nivel}`}>
      <span aria-hidden="true">{n.icono}</span> {n.texto}
    </span>
  )
}
