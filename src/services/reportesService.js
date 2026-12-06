import {
  getReportes,
  getTodosReportes,
  getReporteById,
  agregarReporte,
  actualizarEstado,
  ocultarReporte,
  mostrarReporte,
  validarReporte,
  eliminarReporte,
  filtrarReportes,
  getHistorial,
  getEstadisticas,
  getAuditoria,
} from '../data/reportes'

export const reportesService = {
  listar: () => getReportes(),

  listarTodos: () => getTodosReportes(),

  obtenerPorId: (id) => getReporteById(id),

  crear: (datos) => {
    if (!datos.titulo || datos.titulo.trim().length < 5)
      throw new Error('El título debe tener al menos 5 caracteres.')
    if (!datos.descripcion || datos.descripcion.trim().length < 10)
      throw new Error('La descripción debe tener al menos 10 caracteres.')
    if (!datos.categoria)
      throw new Error('Debe seleccionar una categoría.')
    if (!datos.zona)
      throw new Error('Debe seleccionar una zona.')
    if (datos.evidencias && datos.evidencias.length > 3)
      throw new Error('Se permite un máximo de 3 fotografías.')
    return agregarReporte(datos)
  },

  cambiarEstado: (id, estado, responsable) => actualizarEstado(id, estado, responsable),

  ocultar: (id, responsable) => ocultarReporte(id, responsable),

  mostrar: (id, responsable) => mostrarReporte(id, responsable),

  auditoria: () => getAuditoria(),

  validar: (id) => validarReporte(id),

  eliminar: (id) => eliminarReporte(id),

  filtrar: (filtros) => filtrarReportes(filtros),

  // RF05 - Sugerir reportes similares por categoría y zona antes de confirmar
  sugerirSimilares: ({ categoria, zona, titulo }) => {
    const todos = getReportes()
    const q = (titulo || '').toLowerCase().trim()
    return todos.filter((r) => {
      const mismaCategoria = r.categoria === categoria
      const mismaZona = r.zona === zona
      const tituloSimilar = q.length >= 3 && r.titulo.toLowerCase().includes(q.slice(0, Math.max(3, Math.floor(q.length * 0.6))))
      return (mismaCategoria && mismaZona) || tituloSimilar
    }).slice(0, 3)
  },

  historial: (id) => getHistorial(id),

  estadisticas: () => getEstadisticas(),

  // RF07 - Nivel de prioridad según validaciones
  prioridad: (validaciones) => {
    if (validaciones >= 10) return { nivel: 'Alta',  color: '#ef4444' }
    if (validaciones >= 5)  return { nivel: 'Media', color: '#f59e0b' }
    return                         { nivel: 'Baja',  color: '#94a3b8' }
  },
}
