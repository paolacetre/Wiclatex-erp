// Íconos de los botones de acción del sistema (SVG propios, sin librerías). Toman el color del botón.
const trazo = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round'
}

function Svg({ children }) {
  return (
    <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

// Hoja con la franja "PDF"
export function IconoPdf() {
  return (
    <Svg>
      <path {...trazo} d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path {...trazo} d="M14 3v5h5" />
      <rect x="2.5" y="11.5" width="15" height="7.5" rx="1.6" fill="currentColor" />
      <text
        x="10"
        y="17.4"
        textAnchor="middle"
        fontSize="6.2"
        fontWeight="800"
        fontFamily="Arial, Helvetica, sans-serif"
        style={{ fill: 'var(--wx-superficie)' }}
      >
        PDF
      </text>
    </Svg>
  )
}

export function IconoCorreo() {
  return (
    <Svg>
      <rect {...trazo} x="3" y="5" width="18" height="14" rx="2" />
      <path {...trazo} d="m3.5 6.5 8.5 6 8.5-6" />
    </Svg>
  )
}

// Logo de WhatsApp (para compartir o escribir por WhatsApp)
export function IconoWhatsApp() {
  return (
    <Svg>
      <path
        fill="currentColor"
        d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.69 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"
      />
    </Svg>
  )
}

// Moneda con el signo de pesos
export function IconoPagos() {
  return (
    <Svg>
      <circle {...trazo} cx="12" cy="12" r="9" />
      <path {...trazo} d="M14.8 9.2c-.4-.9-1.5-1.5-2.8-1.5-1.6 0-2.8.9-2.8 2.1 0 2.9 5.7 1.6 5.7 4.4 0 1.2-1.3 2.1-2.9 2.1-1.4 0-2.5-.6-2.9-1.6M12 6.2v1.5M12 16.3v1.5" />
    </Svg>
  )
}

export function IconoVer() {
  return (
    <Svg>
      <path {...trazo} d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle {...trazo} cx="12" cy="12" r="3" />
    </Svg>
  )
}

export function IconoEditar() {
  return (
    <Svg>
      <path {...trazo} d="M4 20h4L19 9a2.83 2.83 0 0 0-4-4L4 16v4Z" />
      <path {...trazo} d="m13.5 6.5 4 4" />
    </Svg>
  )
}

export function IconoEliminar() {
  return (
    <Svg>
      <path {...trazo} d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5.5M14 11v5.5" />
    </Svg>
  )
}

// Desactivar / descontinuar (no se borra: queda inactivo)
export function IconoDesactivar() {
  return (
    <Svg>
      <circle {...trazo} cx="12" cy="12" r="9" />
      <path {...trazo} d="m5.7 5.7 12.6 12.6" />
    </Svg>
  )
}

export function IconoHistorial() {
  return (
    <Svg>
      <path {...trazo} d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" />
      <path {...trazo} d="M3.5 3.5v5h5M12 7.5V12l3 2" />
    </Svg>
  )
}

export function IconoMantenimiento() {
  return (
    <Svg>
      <path {...trazo} d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.4-3.4a6 6 0 0 1-7.9 7.9l-6.1 6.1a2.1 2.1 0 0 1-3-3l6.1-6.1a6 6 0 0 1 7.9-7.9l-3.4 3.4Z" />
    </Svg>
  )
}
