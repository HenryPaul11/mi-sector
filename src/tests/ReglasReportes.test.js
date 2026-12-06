import { describe, expect, it } from 'vitest'
import { reportesService as servicio } from '../services/reportesService'
import { tienePermiso } from '../data/roles'

const moderador = { id: 2, nombre: 'Mod. García', rol: 'moderador' }
const gestor = { id: 3, nombre: 'Gest. Morales', rol: 'gestor' }

describe('Reglas del prototipo', () => {
  it('un respaldo por ciudadano y reporte, sin respaldar el propio', () => {
    const ciudadano = { id: 100, nombre: 'Ciudadano de prueba', rol: 'ciudadano' }
    const antes = servicio.obtenerPorId(2).validaciones
    servicio.validar(2, ciudadano)
    servicio.validar(2, ciudadano)
    expect(servicio.obtenerPorId(2).validaciones).toBe(antes + 1)
    expect(() => servicio.validar(1, { ...ciudadano, id: 1 })).toThrow(/propio/)
    expect(() => servicio.validar(2, gestor)).toThrow(/ciudadano/)
  })

  it('ocultar impide la consulta pública por ID y conserva el acceso del moderador', () => {
    servicio.ocultar(2, moderador)
    try {
      expect(servicio.obtenerPorId(2)).toBeNull()
      expect(servicio.obtenerPorId(2, moderador).oculto).toBe(true)
      expect(servicio.obtenerPorId(2, { id: 5, rol: 'ciudadano' }).oculto).toBe(true)
      expect(servicio.listar().some((r) => r.id === 2)).toBe(false)
    } finally { servicio.mostrar(2, moderador) }
  })

  it('rechaza estados inexistentes e IDs inválidos sin crear historial', () => {
    const antes = servicio.historial(2).length
    expect(() => servicio.cambiarEstado(2, 'inventado', gestor)).toThrow(/Estado/)
    expect(() => servicio.cambiarEstado(-1, 'resuelto', gestor)).toThrow(/no encontrado/)
    expect(() => servicio.cambiarEstado(2, 'en_revision', moderador)).toThrow(/gestor/)
    expect(servicio.historial(2)).toHaveLength(antes)
    expect(servicio.historial(-1)).toHaveLength(0)
  })

  it('los catálogos y las copias devueltas no permiten alterar los datos internos', () => {
    expect(() => servicio.crear({ titulo: 'Reporte válido', descripcion: 'Descripción válida larga.', categoria: 'inventada', zona: 'norte' })).toThrow(/Categoría/)
    const reporte = servicio.obtenerPorId(1)
    reporte.titulo = 'Alterado'
    reporte.evidencias.push('incorrecto')
    expect(servicio.obtenerPorId(1).titulo).not.toBe('Alterado')
    expect(servicio.obtenerPorId(1).evidencias).not.toContain('incorrecto')
    servicio.listar()[0].titulo = 'Otro título'
    expect(servicio.listar()[0].titulo).not.toBe('Otro título')
  })

  it.each([
    ['ciudadano', 'crear_reporte', true], ['ciudadano', 'moderar', false],
    ['moderador', 'moderar', true], ['moderador', 'cambiar_estado', false],
    ['gestor', 'cambiar_estado', true], ['gestor', 'moderar', false],
    ['admin', 'admin', true], ['admin', 'moderar', false], ['admin', 'cambiar_estado', false],
  ])('el rol %s tiene permiso %s: %s', (rol, permiso, esperado) => {
    expect(tienePermiso({ rol }, permiso)).toBe(esperado)
  })

  it('el administrador no puede ejecutar moderación por herencia', () => {
    expect(() => servicio.ocultar(1, { id: 4, nombre: 'Administrador', rol: 'admin' })).toThrow(/permisos/)
  })
})
