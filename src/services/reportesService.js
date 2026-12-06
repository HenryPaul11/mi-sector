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
import { CATEGORIAS, ZONAS } from '../data/reportes'

export const reportesService = {
  listar: () => getReportes(),

  listarTodos: () => getTodosReportes(),

  obtenerPorId: (id, usuario) => {
    const reporte = getReporteById(id)
    if (reporte?.oculto && reporte.autorId !== usuario?.id && !['moderador', 'gestor', 'admin'].includes(usuario?.rol)) return null
    return reporte
  },

  crear: (datos) => {
    if (typeof datos.titulo !== 'string' || datos.titulo.trim().length < 5)
      throw new Error('El título debe tener al menos 5 caracteres.')
    if (typeof datos.descripcion !== 'string' || datos.descripcion.trim().length < 10)
      throw new Error('La descripción debe tener al menos 10 caracteres.')
    if (!datos.categoria)
      throw new Error('Debe seleccionar una categoría.')
    if (!datos.zona)
      throw new Error('Debe seleccionar una zona.')
    if (!CATEGORIAS.some((categoria) => categoria.id === datos.categoria))
      throw new Error('Categoría no válida.')
    if (!ZONAS.some((zona) => zona.id === datos.zona))
      throw new Error('Zona no válida.')
    if (datos.titulo.length > 140 || datos.descripcion.length > 3000)
      throw new Error('El título o la descripción superan el máximo permitido.')
    if (datos.evidencias !== undefined && !Array.isArray(datos.evidencias))
      throw new Error('Las evidencias deben ser una lista de fotografías.')
    if (datos.evidencias && datos.evidencias.length > 3)
      throw new Error('Se permite un máximo de 3 fotografías.')
    return agregarReporte(datos)
  },

  cambiarEstado: (id, estado, responsable) => actualizarEstado(id, estado, responsable),

  ocultar: (id, responsable) => ocultarReporte(id, responsable),

  mostrar: (id, responsable) => mostrarReporte(id, responsable),

  auditoria: () => getAuditoria(),

  validar: (id, usuario) => validarReporte(id, usuario),

  eliminar: (id, usuario) => {
    const reporte = getReporteById(id)
    if (!reporte) throw new Error('Reporte no encontrado.')
    if (!usuario?.id || usuario.rol !== 'ciudadano' || reporte.autorId !== usuario.id)
      throw new Error('Solo puedes eliminar tus propios reportes.')
    if (reporte.estado !== 'recibido') throw new Error('Un reporte en gestión debe conservar su historial.')
    eliminarReporte(id)
  },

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

  // Resumen por perfil: los indicadores ciudadanos nunca incluyen actividad ajena.
  resumenInicio: (usuario) => {
    if (!usuario?.id || !['ciudadano', 'moderador', 'gestor', 'admin'].includes(usuario.rol))
      throw new Error('Se requiere una sesión válida para consultar el inicio.')
    const todos = getTodosReportes()
    const visibles = todos.filter((reporte) => !reporte.oculto)
    const pendientes = (reporte) => !['resuelto', 'rechazado'].includes(reporte.estado)
    const recientes = (reportes) => [...reportes].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)

    if (usuario.rol === 'ciudadano') {
      const propios = todos.filter((reporte) => reporte.autorId === usuario.id)
      return {
        indicadores: {
          propios: propios.length,
          pendientes: propios.filter(pendientes).length,
          resueltos: propios.filter((reporte) => reporte.estado === 'resuelto').length,
          respaldados: visibles.filter((reporte) => reporte.respaldos.some((respaldo) => respaldo.usuarioId === usuario.id)).length,
        },
        seguimiento: recientes(propios).slice(0, 3),
        reportes: recientes(visibles.filter((reporte) => reporte.autorId !== usuario.id)).slice(0, 4),
      }
    }

    if (usuario.rol === 'moderador') return {
      indicadores: {
        recibidos: visibles.filter((reporte) => reporte.estado === 'recibido').length,
        sinEvidencia: visibles.filter((reporte) => reporte.evidencias.length === 0).length,
        ocultos: todos.filter((reporte) => reporte.oculto).length,
        acciones: getAuditoria().filter((evento) => evento.responsableId === usuario.id).length,
      },
      reportes: visibles.filter((reporte) => reporte.estado === 'recibido')
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id).slice(0, 4),
    }

    if (usuario.rol === 'gestor') return {
      indicadores: {
        recibidos: visibles.filter((reporte) => reporte.estado === 'recibido').length,
        enRevision: visibles.filter((reporte) => reporte.estado === 'en_revision').length,
        enAtencion: visibles.filter((reporte) => reporte.estado === 'en_atencion').length,
        resueltos: visibles.filter((reporte) => reporte.estado === 'resuelto').length,
      },
      reportes: visibles.filter(pendientes)
        .sort((a, b) => b.validaciones - a.validaciones || a.fecha.localeCompare(b.fecha) || a.id - b.id).slice(0, 4),
    }

    return {
      indicadores: {
        total: todos.length,
        pendientes: todos.filter(pendientes).length,
        resueltos: todos.filter((reporte) => reporte.estado === 'resuelto').length,
        ocultos: todos.filter((reporte) => reporte.oculto).length,
      },
      reportes: recientes(visibles).slice(0, 4),
    }
  },

  // RF07 - Nivel de prioridad según validaciones
  prioridad: (validaciones) => {
    if (validaciones >= 10) return { nivel: 'Alta',  color: '#b91c1c' }
    if (validaciones >= 5)  return { nivel: 'Media', color: '#92400e' }
    return                         { nivel: 'Baja',  color: '#475569' }
  },
}
