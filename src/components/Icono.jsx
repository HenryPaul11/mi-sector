const trazos = {
  via: <><path d="m6 3-4 18M18 3l4 18M12 3v4m0 3v4m0 3v4" /></>,
  luz: <><path d="M9 18h6m-6 3h6M8 15a7 7 0 1 1 8 0l-1 3H9l-1-3Z" /></>,
  agua: <><path d="M12 2S5 10 5 15a7 7 0 0 0 14 0c0-5-7-13-7-13Z" /></>,
  accesibilidad: <><circle cx="12" cy="4" r="2" /><path d="m4 8 8 2 8-2M12 10v5m0 0-5 7m5-7 5 7" /></>,
  ubicacion: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
  validar: <><path d="M7 10v11H3V10h4Zm0 0 5-8a3 3 0 0 1 2 3l-1 5h6a2 2 0 0 1 2 2l-2 7a3 3 0 0 1-3 2H7" /></>,
  eliminar: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" /></>,
  camara: <><path d="M14 4h-4L8 7H3v13h18V7h-5l-2-3Z" /><circle cx="12" cy="13" r="4" /></>,
  prohibido: <><circle cx="12" cy="12" r="9" /><path d="m6 6 12 12" /></>,
  mostrar: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  ocultar: <><path d="m3 3 18 18M10 5a12 12 0 0 1 2 0c6 0 10 7 10 7a19 19 0 0 1-3 4M6 6a22 22 0 0 0-4 6s4 7 10 7a13 13 0 0 0 5-1M10 10a3 3 0 0 0 4 4" /></>,
  exito: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  error: <><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></>,
  aviso: <><path d="m12 3 10 18H2L12 3ZM12 9v5M12 17h.01" /></>,
}

// Los textos adyacentes o las etiquetas del control describen cada icono.
export default function Icono({ nombre }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{ display: 'inline-block', verticalAlign: '-0.15em', flexShrink: 0 }}
    >
      {trazos[nombre]}
    </svg>
  )
}
