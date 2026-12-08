// Re-exporta desde usuarios.js para mantener compatibilidad con imports existentes
export { getRoles as default, tienePermiso } from './usuarios'

// ROLES como objeto indexado por id (compatibilidad con Navbar, TarjetaIncidencia, etc.)
import { getRoles } from './usuarios'

// Proxy reactivo: construye el objeto ROLES al momento de importar
const _roles = getRoles()
export const ROLES = Object.fromEntries(_roles.map((r) => [r.id, { nombre: r.nombre, color: r.color, descripcion: r.descripcion, permisos: r.permisos }]))
