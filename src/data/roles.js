// Contrato de permisos del prototipo. El servidor verificará estos permisos en el tercer parcial.
export const ROLES = {
  ciudadano: { nombre: 'Ciudadano', color: '#4338ca', descripcion: 'Reporta, respalda y consulta tus incidencias.', permisos: ['crear_reporte', 'validar_reporte', 'ver_mis_reportes'] },
  moderador: { nombre: 'Moderador', color: '#92400e', descripcion: 'Revisa contenido, corrige clasificaciones y gestiona duplicados.', permisos: ['moderar', 'fusionar_reportes', 'ocultar_reportes', 'reclasificar_reportes'] },
  gestor: { nombre: 'Gestor', color: '#1d4ed8', descripcion: 'Atiende incidencias y registra su resolución con evidencia.', permisos: ['cambiar_estado', 'ver_auditoria'] },
  admin: { nombre: 'Administrador', color: '#b91c1c', descripcion: 'Administra usuarios, catálogos y supervisa el sistema.', permisos: ['ver_estadisticas', 'ver_auditoria', 'admin'] },
}

export const tienePermiso = (usuario, accion) => Boolean(usuario && ROLES[usuario.rol]?.permisos.includes(accion))
