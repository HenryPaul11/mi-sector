import { crearDatosMock } from './seed'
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

const datosMock = crearDatosMock()
let reportesData = datosMock.reportes
let historialData = datosMock.historial

let reporteNextId = Math.max(...reportesData.map((reporte) => reporte.id)) + 1

// ── REPORTES ──────────────────────────────────────────────
const copiarReporte = (reporte) => reporte ? { ...reporte, evidencias: [...reporte.evidencias], respaldos: reporte.respaldos.map((voto) => ({ ...voto })) } : null

// Un reporte es visible al público solo si el moderador ya lo revisó (no está en 'recibido') y no está oculto.
const esPublico = (r) => !r.oculto && r.estado !== 'recibido'

export const getReportes = () => reportesData.filter(esPublico).map(copiarReporte)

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

export const actualizarEstado = (id, nuevoEstado, responsable, nota = {}) => {
  if (!getReporteById(id)) throw new Error('Reporte no encontrado.')
  if (!ESTADOS.some((estado) => estado.id === nuevoEstado)) throw new Error('Estado no válido.')
  if (!responsable?.id || responsable.rol !== 'gestor') throw new Error('Se requiere un gestor responsable.')
  if (getReporteById(id).estado === nuevoEstado) return
  reportesData = reportesData.map((r) =>
    r.id === Number(id) ? { ...r, estado: nuevoEstado } : r
  )
  _agregarHistorial(Number(id), nuevoEstado, responsable.nombre, nota)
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

export const aprobarReporte = (id, responsable) => {
  if (!responsable?.id || responsable.rol !== 'moderador')
    throw new Error('Se requiere un moderador responsable.')
  const reporte = getReporteById(id)
  if (!reporte) throw new Error('Reporte no encontrado.')
  if (reporte.estado !== 'recibido')
    throw new Error('Solo se pueden aprobar reportes en estado Recibido.')

  reportesData = reportesData.map((r) =>
    r.id === Number(id) ? { ...r, estado: 'en_revision' } : r
  )
  _agregarHistorial(Number(id), 'en_revision', responsable.nombre)
  auditoriaData.push({
    id: auditoriaNextId++,
    fecha: new Date().toISOString(),
    accion: 'aprobar',
    reporteId: reporte.id,
    reporteTitulo: reporte.titulo,
    responsableId: responsable.id,
    responsableNombre: responsable.nombre,
    responsableRol: responsable.rol,
    anterior: 'Recibido',
    nuevo: 'En revisión (aprobado)',
  })
}

export const rechazarReporte = (id, responsable, nota) => {
  if (!responsable?.id || responsable.rol !== 'moderador')
    throw new Error('Se requiere un moderador responsable.')
  if (!nota || nota.trim().length < 5)
    throw new Error('Escribe una nota de al menos 5 caracteres explicando el rechazo.')
  if (nota.trim().length > 500)
    throw new Error('La nota no puede superar los 500 caracteres.')
  const reporte = getReporteById(id)
  if (!reporte) throw new Error('Reporte no encontrado.')
  if (reporte.estado === 'rechazado')
    throw new Error('Este reporte ya fue rechazado.')

  reportesData = reportesData.map((r) =>
    r.id === Number(id)
      ? { ...r, estado: 'rechazado', oculto: true, notaRechazo: nota.trim(), rechazadoPor: responsable.nombre }
      : r
  )
  _agregarHistorial(Number(id), 'rechazado', responsable.nombre)
  // Registrar en auditoría como ocultado por rechazo
  auditoriaData.push({
    id: auditoriaNextId++,
    fecha: new Date().toISOString(),
    accion: 'rechazar',
    reporteId: reporte.id,
    reporteTitulo: reporte.titulo,
    responsableId: responsable.id,
    responsableNombre: responsable.nombre,
    responsableRol: responsable.rol,
    anterior: 'Visible',
    nuevo: 'Rechazado y oculto',
    nota: nota.trim(),
  })
}

const ESTADOS_FUSIONABLES = ['recibido', 'en_revision']
const NIVEL_AVANCE = { recibido: 0, en_revision: 1 }
const ESTADO_LABEL = { recibido: 'Recibido', en_revision: 'En revisión', en_atencion: 'En atención', resuelto: 'Resuelto', rechazado: 'Rechazado' }

export const fusionarReportes = (idA, idB, responsable) => {
  if (!responsable?.id || responsable.rol !== 'moderador')
    throw new Error('Se requiere un moderador responsable.')
  if (Number(idA) === Number(idB))
    throw new Error('Debes seleccionar dos reportes distintos.')

  const reporteA = getReporteById(idA)
  const reporteB = getReporteById(idB)
  if (!reporteA) throw new Error('Primer reporte no encontrado.')
  if (!reporteB) throw new Error('Segundo reporte no encontrado.')
  if (reporteA.oculto || reporteB.oculto)
    throw new Error('No se puede fusionar un reporte que ya está oculto.')

  // Validar que ambos estén en etapa de evaluación (sin gestión activa)
  if (!ESTADOS_FUSIONABLES.includes(reporteA.estado))
    throw new Error(`El reporte #${reporteA.id} está "${ESTADO_LABEL[reporteA.estado]}" y ya tiene gestión activa. Solo se fusionan reportes en Recibido o En revisión.`)
  if (!ESTADOS_FUSIONABLES.includes(reporteB.estado))
    throw new Error(`El reporte #${reporteB.id} está "${ESTADO_LABEL[reporteB.estado]}" y ya tiene gestión activa. Solo se fusionan reportes en Recibido o En revisión.`)

  // La jerarquía de avance decide quién es el principal automáticamente:
  // En revisión > Recibido. Si tienen el mismo estado, el de más respaldos es el principal.
  const nivelA = NIVEL_AVANCE[reporteA.estado]
  const nivelB = NIVEL_AVANCE[reporteB.estado]
  const principal = nivelA > nivelB || (nivelA === nivelB && reporteA.validaciones >= reporteB.validaciones)
    ? reporteA : reporteB
  const secundario = principal.id === reporteA.id ? reporteB : reporteA

  // Transferir respaldos únicos del secundario al principal
  const respaldosNuevos = secundario.respaldos.filter(
    (v) => !principal.respaldos.some((r) => r.usuarioId === v.usuarioId)
  )
  reportesData = reportesData.map((r) => {
    if (r.id === principal.id) {
      const totalRespaldos = r.respaldos.concat(respaldosNuevos)
      return { ...r, respaldos: totalRespaldos, validaciones: totalRespaldos.length }
    }
    return r
  })
  // Ocultar el secundario y registrar en auditoría
  cambiarVisibilidad(secundario.id, true, responsable)

  return { principalId: principal.id, secundarioId: secundario.id }
}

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
    if (!esPublico(r)) return false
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

const _agregarHistorial = (reporteId, estado, responsable, nota = {}) => {
  historialData = [
    ...historialData,
    {
      id: _historialNextId++,
      reporteId,
      estado,
      fecha: new Date().toISOString(),
      responsable,
      encargado:       nota.encargado       || null,
      fechaEstimada:   nota.fechaEstimada   || null,
      fechaResolucion: nota.fechaResolucion || null,
      notaGestor:      nota.notaGestor      || null,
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
