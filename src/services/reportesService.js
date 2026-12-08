import {
  getReportes,
  getTodosReportes,
  getReporteById,
  agregarReporte,
  actualizarEstado,
  ocultarReporte,
  mostrarReporte,
  aprobarReporte,
  rechazarReporte,
  fusionarReportes,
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

  cambiarEstado: (id, estado, responsable, nota) => actualizarEstado(id, estado, responsable, nota),

  ocultar: (id, responsable) => ocultarReporte(id, responsable),

  mostrar: (id, responsable) => mostrarReporte(id, responsable),

  aprobar: (id, responsable) => aprobarReporte(id, responsable),

  rechazar: (id, responsable, nota) => rechazarReporte(id, responsable, nota),

  fusionar: (idPrincipal, idSecundario, responsable) =>
    fusionarReportes(idPrincipal, idSecundario, responsable),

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
    const palabras = (texto = '') =>
      texto.toLowerCase().split(/\s+/).filter((p) => p.length >= 4)
    const palabrasNuevo = new Set(palabras(titulo))

    const porZonaCategoria = []
    const porTitulo = []

    for (const r of todos) {
      const mismoLugar = r.categoria === categoria && r.zona === zona
      const coincidencias = palabras(r.titulo).filter((p) => palabrasNuevo.has(p)).length
      const tituloSimilar = palabrasNuevo.size > 0 && coincidencias >= Math.min(2, palabrasNuevo.size)

      if (mismoLugar) porZonaCategoria.push(r)
      else if (tituloSimilar) porTitulo.push(r)
    }

    return [...porZonaCategoria, ...porTitulo].slice(0, 3)
  },

  historial: (id) => getHistorial(id),

  estadisticas: () => getEstadisticas(),

  // Resumen por perfil: los indicadores ciudadanos nunca incluyen actividad ajena.
  resumenInicio: (usuario) => {
    if (!usuario?.id || !['ciudadano', 'moderador', 'gestor', 'admin'].includes(usuario.rol))
      throw new Error('Se requiere una sesión válida para consultar el inicio.')
    const todos = getTodosReportes()
    // Públicos: no ocultos y ya revisados por moderador (estado != recibido)
    const publicos = todos.filter((r) => !r.oculto && r.estado !== 'recibido')
    const visibles = todos.filter((r) => !r.oculto)
    const pendientes = (reporte) => !['resuelto', 'rechazado'].includes(reporte.estado)
    const recientes = (reportes) => [...reportes].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id)

    if (usuario.rol === 'ciudadano') {
      const propios = todos.filter((reporte) => reporte.autorId === usuario.id)
      return {
        indicadores: {
          propios: propios.length,
          pendientes: propios.filter(pendientes).length,
          resueltos: propios.filter((reporte) => reporte.estado === 'resuelto').length,
          respaldados: publicos.filter((reporte) => reporte.respaldos.some((respaldo) => respaldo.usuarioId === usuario.id)).length,
        },
        seguimiento: recientes(propios).slice(0, 3),
        // Solo reportes aprobados por el moderador, excluyendo los propios
        reportes: recientes(publicos.filter((reporte) => reporte.autorId !== usuario.id)).slice(0, 4),
      }
    }

    if (usuario.rol === 'moderador') return {
      indicadores: {
        // Para el moderador, 'recibidos' son los pendientes de su revisión
        recibidos: visibles.filter((reporte) => reporte.estado === 'recibido').length,
        sinEvidencia: visibles.filter((reporte) => reporte.evidencias.length === 0).length,
        ocultos: todos.filter((reporte) => reporte.oculto).length,
        acciones: getAuditoria().filter((evento) => evento.responsableId === usuario.id).length,
      },
      // El moderador ve los recibidos (pendientes de revisión) en su inicio
      reportes: visibles.filter((reporte) => reporte.estado === 'recibido')
        .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id).slice(0, 4),
    }

    if (usuario.rol === 'gestor') return {
      indicadores: {
        recibidos: publicos.filter((reporte) => reporte.estado === 'recibido').length,
        enRevision: publicos.filter((reporte) => reporte.estado === 'en_revision').length,
        enAtencion: publicos.filter((reporte) => reporte.estado === 'en_atencion').length,
        resueltos: publicos.filter((reporte) => reporte.estado === 'resuelto').length,
      },
      reportes: publicos.filter(pendientes)
        .sort((a, b) => b.validaciones - a.validaciones || a.fecha.localeCompare(b.fecha) || a.id - b.id).slice(0, 4),
    }

    // admin
    return {
      indicadores: {
        total: todos.length,
        pendientes: todos.filter(pendientes).length,
        resueltos: todos.filter((reporte) => reporte.estado === 'resuelto').length,
        ocultos: todos.filter((reporte) => reporte.oculto).length,
      },
      reportes: recientes(publicos).slice(0, 4),
    }
  },

  // RF07 - Nivel de prioridad según validaciones
  prioridad: (validaciones) => {
    if (validaciones >= 10) return { nivel: 'Alta',  color: '#b91c1c' }
    if (validaciones >= 5)  return { nivel: 'Media', color: '#92400e' }
    return                         { nivel: 'Baja',  color: '#475569' }
  },
}
