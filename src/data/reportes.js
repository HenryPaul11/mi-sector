// Datos simulados - RF01, RF02, RF03, RF04, RF07, RF08, RF09
export const CATEGORIAS = [
  { id: 'baches',       label: 'Baches y vías'    },
  { id: 'luminarias',   label: 'Luminarias'        },
  { id: 'basura',       label: 'Basura acumulada'  },
  { id: 'agua',         label: 'Fugas de agua'     },
  { id: 'senalizacion', label: 'Señalización'      },
  { id: 'accesibilidad',label: 'Accesibilidad'     },
]

export const ESTADOS = [
  { id: 'recibido',    label: 'Recibido',    color: '#6366f1' },
  { id: 'en_revision', label: 'En revisión', color: '#f59e0b' },
  { id: 'en_atencion', label: 'En atención', color: '#3b82f6' },
  { id: 'resuelto',    label: 'Resuelto',    color: '#22c55e' },
  { id: 'rechazado',   label: 'Rechazado',   color: '#ef4444' },
]

export const ZONAS = [
  { id: 'norte',  label: 'Norte'  },
  { id: 'sur',    label: 'Sur'    },
  { id: 'centro', label: 'Centro' },
  { id: 'este',   label: 'Este'   },
  { id: 'oeste',  label: 'Oeste'  },
]

// RF09 - Historial de cambios de estado
let historialData = [
  { id: 1, reporteId: 1, estado: 'recibido',    fecha: '2026-10-15', responsable: 'Sistema'       },
  { id: 2, reporteId: 1, estado: 'en_revision', fecha: '2026-10-16', responsable: 'Gest. Morales' },
  { id: 3, reporteId: 1, estado: 'en_atencion', fecha: '2026-10-18', responsable: 'Gest. Morales' },
  { id: 4, reporteId: 4, estado: 'recibido',    fecha: '2026-10-22', responsable: 'Sistema'       },
  { id: 5, reporteId: 4, estado: 'en_revision', fecha: '2026-10-23', responsable: 'Gest. Morales' },
  { id: 6, reporteId: 6, estado: 'recibido',    fecha: '2026-10-10', responsable: 'Sistema'       },
  { id: 7, reporteId: 6, estado: 'resuelto',    fecha: '2026-10-14', responsable: 'Gest. Morales' },
]

let reportesData = [
  {
    id: 1,
    titulo: 'Hueco en Av. Quito frente al parque',
    descripcion: 'Existe un hueco de aproximadamente 50cm de diámetro que representa peligro para los conductores y peatones.',
    categoria: 'baches',
    zona: 'centro',
    estado: 'en_atencion',
    fecha: '2026-10-15',
    validaciones: 12,
    autor: 'Juan Pérez',
    autorId: 1,
    oculto: false,
    // RF02 - evidencias como data URLs (vacío en datos iniciales)
    evidencias: [],
  },
  {
    id: 2,
    titulo: 'Luminaria apagada en calle Ibarra',
    descripcion: 'Tres postes de luz llevan más de dos semanas apagados, generando inseguridad en el sector.',
    categoria: 'luminarias',
    zona: 'norte',
    estado: 'recibido',
    fecha: '2026-10-18',
    validaciones: 7,
    autor: 'María Gómez',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 3,
    titulo: 'Acumulación de basura en esquina de la 29 de Mayo',
    descripcion: 'Los residentes del sector han acumulado basura en la esquina y no es retirada desde hace más de una semana.',
    categoria: 'basura',
    zona: 'sur',
    estado: 'recibido',
    fecha: '2026-10-20',
    validaciones: 5,
    autor: 'Carlos López',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 4,
    titulo: 'Fuga de agua en tubería principal',
    descripcion: 'Se observa fuga constante de agua en la tubería principal de la calle Latacunga. Se desperdicia agua hace varios días.',
    categoria: 'agua',
    zona: 'este',
    estado: 'en_revision',
    fecha: '2026-10-22',
    validaciones: 9,
    autor: 'Ana Morales',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 5,
    titulo: 'Señal de tránsito caída',
    descripcion: 'La señal de PARE en la intersección de las calles principales se encuentra caída desde la semana pasada.',
    categoria: 'senalizacion',
    zona: 'oeste',
    estado: 'recibido',
    fecha: '2026-10-24',
    validaciones: 3,
    autor: 'Pedro Ruiz',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
  {
    id: 6,
    titulo: 'Rampa de accesibilidad dañada',
    descripcion: 'La rampa para personas con movilidad reducida frente al mercado municipal está completamente dañada.',
    categoria: 'accesibilidad',
    zona: 'centro',
    estado: 'resuelto',
    fecha: '2026-10-10',
    validaciones: 15,
    autor: 'Lucía Vera',
    autorId: 1,
    oculto: false,
    evidencias: [],
  },
]

// ── REPORTES ──────────────────────────────────────────────
export const getReportes = () => reportesData.filter((r) => !r.oculto)

export const getTodosReportes = () => [...reportesData]

export const getReporteById = (id) =>
  reportesData.find((r) => r.id === Number(id)) || null

export const agregarReporte = (nuevoReporte) => {
  const id = reportesData.length > 0 ? Math.max(...reportesData.map((r) => r.id)) + 1 : 1
  const reporte = {
    ...nuevoReporte,
    id,
    estado: 'recibido',
    validaciones: 0,
    fecha: new Date().toISOString().split('T')[0],
    oculto: false,
    evidencias: nuevoReporte.evidencias || [],
  }
  reportesData = [reporte, ...reportesData]
  // Registrar historial
  _agregarHistorial(id, 'recibido', reporte.autor || 'Sistema')
  return reporte
}

export const actualizarEstado = (id, nuevoEstado, responsable) => {
  reportesData = reportesData.map((r) =>
    r.id === Number(id) ? { ...r, estado: nuevoEstado } : r
  )
  _agregarHistorial(Number(id), nuevoEstado, responsable || 'Sistema')
}

// Registro de moderación del prototipo en memoria, igual que los reportes.
let auditoriaData = []
let auditoriaNextId = 1

export const getAuditoria = () => auditoriaData.slice().reverse().map((evento) => ({ ...evento }))

const cambiarVisibilidad = (id, oculto, responsable) => {
  if (!responsable?.id || !responsable.nombre || !['moderador', 'admin'].includes(responsable.rol)) {
    throw new Error('Se requiere un responsable con permisos de moderación.')
  }
  const reporte = getReporteById(id)
  if (!reporte) throw new Error('Reporte no encontrado.')
  if (reporte.oculto === oculto) return

  const evento = {
    id: auditoriaNextId++,
    fecha: new Date().toISOString(),
    accion: oculto ? 'ocultar' : 'mostrar',
    reporteId: reporte.id,
    reporteTitulo: reporte.titulo,
    responsableId: responsable.id,
    responsableNombre: responsable.nombre,
    responsableRol: responsable.rol,
    anterior: reporte.oculto ? 'Oculto' : 'Visible',
    nuevo: oculto ? 'Oculto' : 'Visible',
  }
  reportesData = reportesData.map((r) => r.id === reporte.id ? { ...r, oculto } : r)
  auditoriaData.push(evento)
}

export const ocultarReporte = (id, responsable) => cambiarVisibilidad(id, true, responsable)
export const mostrarReporte = (id, responsable) => cambiarVisibilidad(id, false, responsable)

export const validarReporte = (id) => {
  reportesData = reportesData.map((r) =>
    r.id === Number(id) ? { ...r, validaciones: r.validaciones + 1 } : r
  )
}

export const eliminarReporte = (id) => {
  reportesData = reportesData.filter((r) => r.id !== Number(id))
  historialData = historialData.filter((h) => h.reporteId !== Number(id))
}

export const filtrarReportes = ({ categoria, estado, zona, busqueda }) => {
  return reportesData.filter((r) => {
    if (r.oculto) return false
    if (categoria && r.categoria !== categoria) return false
    if (estado && r.estado !== estado) return false
    if (zona && r.zona !== zona) return false
    if (busqueda) {
      const q = busqueda.toLowerCase()
      if (!r.titulo.toLowerCase().includes(q) && !r.descripcion.toLowerCase().includes(q))
        return false
    }
    return true
  })
}

// ── HISTORIAL ─────────────────────────────────────────────
let _historialNextId = historialData.length + 1

const _agregarHistorial = (reporteId, estado, responsable) => {
  historialData = [
    ...historialData,
    {
      id: _historialNextId++,
      reporteId,
      estado,
      fecha: new Date().toISOString().split('T')[0],
      responsable,
    },
  ]
}

export const getHistorial = (reporteId) =>
  historialData
    .filter((h) => h.reporteId === Number(reporteId))
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))

// ── ESTADÍSTICAS ──────────────────────────────────────────
export const getEstadisticas = () => {
  const todos = [...reportesData]

  const porCategoria = CATEGORIAS.map((c) => ({
    label: c.label,
    total: todos.filter((r) => r.categoria === c.id).length,
  }))

  const porEstado = ESTADOS.map((e) => ({
    label: e.label,
    color: e.color,
    total: todos.filter((r) => r.estado === e.id).length,
  }))

  const porZona = ZONAS.map((z) => ({
    label: z.label,
    total: todos.filter((r) => r.zona === z.id).length,
  }))

  return { porCategoria, porEstado, porZona, total: todos.length }
}
