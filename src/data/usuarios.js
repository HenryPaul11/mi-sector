// ── Catálogo de permisos disponibles en la app ─────────────────
export const PERMISOS_DISPONIBLES = [
  { id: 'crear_reporte',     label: 'Crear reportes',        grupo: 'Ciudadano'       },
  { id: 'validar_reporte',   label: 'Respaldar reportes',    grupo: 'Ciudadano'       },
  { id: 'ver_mis_reportes',  label: 'Ver mis reportes',      grupo: 'Ciudadano'       },
  { id: 'moderar',           label: 'Moderar reportes',      grupo: 'Moderación'      },
  { id: 'fusionar_reportes', label: 'Fusionar duplicados',   grupo: 'Moderación'      },  { id: 'cambiar_estado',    label: 'Cambiar estado',        grupo: 'Gestión'         },
  { id: 'ver_auditoria',     label: 'Ver auditoría',         grupo: 'Gestión'         },
  { id: 'ver_estadisticas',  label: 'Ver estadísticas',      grupo: 'Administración'  },
  { id: 'admin',             label: 'Administración total',  grupo: 'Administración'  },
]

// ── Roles del sistema (esBase: true = no editables ni eliminables) ──
let rolesData = [
  { id: 'ciudadano', nombre: 'Ciudadano',     color: '#4338ca', descripcion: 'Reporta, respalda y consulta tus incidencias.',                    permisos: ['crear_reporte', 'validar_reporte', 'ver_mis_reportes'],  esBase: true },
  { id: 'moderador', nombre: 'Moderador',     color: '#92400e', descripcion: 'Revisa contenido, corrige clasificaciones y gestiona duplicados.', permisos: ['moderar', 'fusionar_reportes'],      esBase: true },
  { id: 'gestor',    nombre: 'Gestor',        color: '#1d4ed8', descripcion: 'Atiende incidencias y registra su resolución con evidencia.',      permisos: ['cambiar_estado', 'ver_auditoria'],                       esBase: true },
  { id: 'admin',     nombre: 'Administrador', color: '#b91c1c', descripcion: 'Administra usuarios, catálogos y supervisa el sistema.',           permisos: ['ver_estadisticas', 'ver_auditoria', 'admin'],            esBase: true },
]
let rolNextId = 100 // IDs numéricos para roles personalizados

// ── Usuarios ────────────────────────────────────────────────────
let usuariosData = [
  { id: 1, nombre: 'Juan Pérez',     email: 'ciudadano@misector.com', password: '123456', rolId: 'ciudadano', activo: true, esStaff: false, fechaCreacion: '2026-01-01' },
  { id: 2, nombre: 'Mod. García',    email: 'moderador@misector.com', password: '123456', rolId: 'moderador', activo: true, esStaff: true,  fechaCreacion: '2026-01-01' },
  { id: 3, nombre: 'Gest. Morales',  email: 'gestor@misector.com',    password: '123456', rolId: 'gestor',    activo: true, esStaff: true,  fechaCreacion: '2026-01-01' },
  { id: 4, nombre: 'Admin. Sistema', email: 'admin@misector.com',     password: '123456', rolId: 'admin',     activo: true, esStaff: true,  fechaCreacion: '2026-01-01' },
]
let usuarioNextId = 5

const copiarRol     = (r) => r ? { ...r, permisos: [...r.permisos] } : null
const copiarUsuario = (u) => u ? { ...u } : null

// ── ROLES ────────────────────────────────────────────────────────
export const getRoles    = () => rolesData.map(copiarRol)
export const getRolById  = (id) => copiarRol(rolesData.find((r) => r.id === id))

export const crearRol = (datos) => {
  if (!datos.nombre?.trim()) throw new Error('El nombre del rol es obligatorio.')
  if (!datos.permisos?.length) throw new Error('El rol debe tener al menos un permiso.')
  const idNuevo = String(rolNextId++)
  const rol = { id: idNuevo, nombre: datos.nombre.trim(), color: datos.color || '#475569', descripcion: datos.descripcion?.trim() || '', permisos: [...datos.permisos], esBase: false }
  rolesData = [...rolesData, rol]
  return copiarRol(rol)
}

export const editarRol = (id, datos) => {
  const rol = rolesData.find((r) => r.id === id)
  if (!rol) throw new Error('Rol no encontrado.')
  if (rol.esBase) throw new Error('Los roles del sistema no se pueden editar.')
  if (!datos.nombre?.trim()) throw new Error('El nombre del rol es obligatorio.')
  if (!datos.permisos?.length) throw new Error('El rol debe tener al menos un permiso.')
  rolesData = rolesData.map((r) => r.id === id
    ? { ...r, nombre: datos.nombre.trim(), color: datos.color || r.color, descripcion: datos.descripcion?.trim() ?? r.descripcion, permisos: [...datos.permisos] }
    : r)
}

export const eliminarRol = (id) => {
  const rol = rolesData.find((r) => r.id === id)
  if (!rol) throw new Error('Rol no encontrado.')
  if (rol.esBase) throw new Error('Los roles del sistema no se pueden eliminar.')
  if (usuariosData.some((u) => u.rolId === id && u.activo)) throw new Error('No se puede eliminar un rol que tiene usuarios activos asignados.')
  rolesData = rolesData.filter((r) => r.id !== id)
}

// ── USUARIOS ─────────────────────────────────────────────────────
export const getUsuarios       = () => usuariosData.map(copiarUsuario)
export const getUsuarioById    = (id) => copiarUsuario(usuariosData.find((u) => u.id === Number(id)))
export const getUsuarioByEmail = (email) => copiarUsuario(usuariosData.find((u) => u.email === email.trim().toLowerCase()))

export const registrarCiudadano = (datos) => {
  if (!datos.nombre?.trim() || datos.nombre.trim().length < 2) throw new Error('El nombre debe tener al menos 2 caracteres.')
  if (!datos.email?.trim()) throw new Error('El correo es obligatorio.')
  if (usuariosData.some((u) => u.email === datos.email.trim().toLowerCase())) throw new Error('Ya existe una cuenta con ese correo.')
  if (!datos.password || datos.password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.')
  if (datos.password !== datos.confirmar) throw new Error('Las contraseñas no coinciden.')
  const nuevo = { id: usuarioNextId++, nombre: datos.nombre.trim(), email: datos.email.trim().toLowerCase(), password: datos.password, rolId: 'ciudadano', activo: true, esStaff: false, fechaCreacion: new Date().toISOString().slice(0, 10) }
  usuariosData = [...usuariosData, nuevo]
  return copiarUsuario(nuevo)
}

export const crearUsuarioStaff = (datos, adminId) => {
  if (!datos.nombre?.trim() || datos.nombre.trim().length < 2) throw new Error('El nombre debe tener al menos 2 caracteres.')
  if (!datos.email?.trim()) throw new Error('El correo es obligatorio.')
  if (usuariosData.some((u) => u.email === datos.email.trim().toLowerCase())) throw new Error('Ya existe una cuenta con ese correo.')
  if (!datos.password || datos.password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.')
  const rolDestino = rolesData.find((r) => r.id === datos.rolId)
  if (!rolDestino) throw new Error('Rol no válido.')
  if (datos.rolId === 'ciudadano') throw new Error('Los ciudadanos se registran por su cuenta. Usa el formulario de registro.')
  if (datos.rolId === 'admin' && usuariosData.some((u) => u.rolId === 'admin' && u.activo && u.id !== Number(adminId))) throw new Error('Ya existe un administrador activo. Solo puede haber uno.')
  const nuevo = { id: usuarioNextId++, nombre: datos.nombre.trim(), email: datos.email.trim().toLowerCase(), password: datos.password, rolId: datos.rolId, activo: true, esStaff: true, fechaCreacion: new Date().toISOString().slice(0, 10) }
  usuariosData = [...usuariosData, nuevo]
  return copiarUsuario(nuevo)
}

export const editarUsuario = (id, datos, adminId) => {
  const usuario = usuariosData.find((u) => u.id === Number(id))
  if (!usuario) throw new Error('Usuario no encontrado.')
  if (!datos.nombre?.trim() || datos.nombre.trim().length < 2) throw new Error('El nombre debe tener al menos 2 caracteres.')
  if (datos.rolId) {
    const rolDestino = rolesData.find((r) => r.id === datos.rolId)
    if (!rolDestino) throw new Error('Rol no válido.')
    if (datos.rolId === 'ciudadano' && usuario.esStaff) throw new Error('No se puede asignar el rol ciudadano a un usuario de staff.')
    if (datos.rolId === 'admin' && Number(id) !== Number(adminId) && usuariosData.some((u) => u.rolId === 'admin' && u.activo && u.id !== Number(id))) throw new Error('Ya existe un administrador activo.')
    if (Number(id) === Number(adminId) && datos.rolId !== 'admin') throw new Error('El administrador no puede cambiar su propio rol.')
  }
  usuariosData = usuariosData.map((u) => u.id === Number(id)
    ? { ...u, nombre: datos.nombre.trim(), rolId: datos.rolId ?? u.rolId, activo: datos.activo !== undefined ? datos.activo : u.activo }
    : u)
}

export const toggleActivoUsuario = (id, adminId) => {
  if (Number(id) === Number(adminId)) throw new Error('No puedes desactivar tu propia cuenta.')
  const usuario = usuariosData.find((u) => u.id === Number(id))
  if (!usuario) throw new Error('Usuario no encontrado.')
  usuariosData = usuariosData.map((u) => u.id === Number(id) ? { ...u, activo: !u.activo } : u)
}

export const eliminarUsuario = (id, adminId) => {
  if (Number(id) === Number(adminId)) throw new Error('No puedes eliminar tu propia cuenta.')
  const usuario = usuariosData.find((u) => u.id === Number(id))
  if (!usuario) throw new Error('Usuario no encontrado.')
  if (usuario.rolId === 'admin') throw new Error('No se puede eliminar al administrador del sistema.')
  usuariosData = usuariosData.filter((u) => u.id !== Number(id))
}

// Para compatibilidad con AuthContext: verifica credenciales
export const verificarCredenciales = (email, password) => {
  const u = usuariosData.find((u) => u.email === email.trim().toLowerCase() && u.password === password)
  if (!u || !u.activo) return null
  const rol = rolesData.find((r) => r.id === u.rolId)
  return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rolId, permisos: rol?.permisos || [] }
}

export const tienePermiso = (usuario, accion) => {
  if (!usuario) return false
  const rol = rolesData.find((r) => r.id === usuario.rol)
  return rol?.permisos.includes(accion) ?? false
}
