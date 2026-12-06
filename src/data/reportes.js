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
  { id: 'en_revision', label: 'En revisión', color: '#92400e' },
  { id: 'en_atencion', label: 'En atención', color: '#1d4ed8' },
  { id: 'resuelto',    label: 'Resuelto',    color: '#166534' },
  { id: 'rechazado',   label: 'Rechazado',   color: '#b91c1c' },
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

const direcciones = ['Av. Quito, frente al parque', 'Calle Ibarra, sector norte', 'Esquina de la calle 29 de Mayo', 'Calle Latacunga, tubería principal', 'Intersección de calles principales, sector oeste', 'Frente al mercado municipal']
reportesData = reportesData.map((reporte, index) => ({ ...reporte, autorId: index === 0 ? 1 : index + 4, direccion: direcciones[index], respaldos: [] }))
// Todo reporte incluye la entrada de recepción, también en los datos de prueba.
for (const reporte of reportesData) {
  if (!historialData.some((evento) => evento.reporteId === reporte.id)) {
    historialData.push({ id: historialData.length + 1, reporteId: reporte.id, estado: 'recibido', fecha: `${reporte.fecha}T12:00:00-05:00`, responsable: reporte.autor })
  }
}
let reporteNextId = Math.max(...reportesData.map((reporte) => reporte.id)) + 1

// ── REPORTES ──────────────────────────────────────────────
const copiarReporte = (reporte) => reporte ? { ...reporte, evidencias: [...reporte.evidencias], respaldos: reporte.respaldos.map((voto) => ({ ...voto })) } : null

export const getReportes = () => reportesData.filter((r) => !r.oculto).map(copiarReporte)

export const getTodosReportes = () => reportesData.map(copiarReporte)

export const getReporteById = (id) =>
  copiarReporte(reportesData.find((r) => r.id === Number(id)))

export const agregarReporte = (nuevoReporte) => {
  const id = reporteNextId++
  const reporte = {
    ...nuevoReporte,
    id,
    estado: 'recibido',
    validaciones: 0,
    respaldos: [],
    fecha: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Guayaquil', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()),
    oculto: false,
    evidencias: nuevoReporte.evidencias || [],
  }
  reportesData = [reporte, ...reportesData]
  // Registrar historial
  _agregarHistorial(id, 'recibido', reporte.autor || 'Sistema')
  return copiarReporte(reporte)
}

export const actualizarEstado = (id, nuevoEstado, responsable) => {
  if (!getReporteById(id)) throw new Error('Reporte no encontrado.')
  if (!ESTADOS.some((estado) => estado.id === nuevoEstado)) throw new Error('Estado no válido.')
  if (!responsable?.id || responsable.rol !== 'gestor') throw new Error('Se requiere un gestor responsable.')
  if (getReporteById(id).estado === nuevoEstado) return
  reportesData = reportesData.map((r) =>
    r.id === Number(id) ? { ...r, estado: nuevoEstado } : r
  )
  _agregarHistorial(Number(id), nuevoEstado, responsable.nombre)
}

// Registro de moderación del prototipo en memoria, igual que los reportes.
let auditoriaData = []
let auditoriaNextId = 1

export const getAuditoria = () => auditoriaData.slice().reverse().map((evento) => ({ ...evento }))

const cambiarVisibilidad = (id, oculto, responsable) => {
  if (!responsable?.id || !responsable.nombre || responsable.rol !== 'moderador') {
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

export const validarReporte = (id, usuario) => {
  const reporte = getReporteById(id)
  if (!reporte || reporte.oculto) throw new Error('Reporte no encontrado.')
  if (!usuario?.id || usuario.rol !== 'ciudadano') throw new Error('Solo un ciudadano puede respaldar reportes.')
  if (reporte.autorId === usuario.id) throw new Error('No puedes respaldar tu propio reporte.')
  if (reporte.respaldos.some((voto) => voto.usuarioId === usuario.id)) return
  reportesData = reportesData.map((r) =>
    r.id === Number(id) ? { ...r, validaciones: r.validaciones + 1, respaldos: [...r.respaldos, { usuarioId: usuario.id, fecha: new Date().toISOString() }] } : r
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
  }).map(copiarReporte)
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
      fecha: new Date().toISOString(),
      responsable,
    },
  ]
}

export const getHistorial = (reporteId) =>
  historialData
    .filter((h) => h.reporteId === Number(reporteId))
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha) || b.id - a.id)
    .map((evento) => ({ ...evento }))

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
