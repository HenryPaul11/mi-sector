import { describe, it, expect } from 'vitest'
import { reportesService } from '../services/reportesService'

describe('reportesService', () => {
  it('lista todos los reportes visibles iniciales', () => {
    const reportes = reportesService.listar()
    expect(Array.isArray(reportes)).toBe(true)
    expect(reportes.length).toBeGreaterThan(0)
    reportes.forEach((r) => expect(r.oculto).toBe(false))
  })

  it('crea un reporte válido y lo agrega a la lista', () => {
    const antes = reportesService.listarTodos().length
    const nuevo = reportesService.crear({
      titulo: 'Prueba de reporte nuevo',
      descripcion: 'Descripción de prueba con más de diez caracteres.',
      categoria: 'baches',
      zona: 'norte',
      autor: 'Test',
      autorId: 99,
    })
    // El reporte nace en 'recibido' y no aparece en listar() hasta ser aprobado
    expect(reportesService.listarTodos().length).toBe(antes + 1)
    expect(nuevo.estado).toBe('recibido')
    expect(nuevo.validaciones).toBe(0)
    expect(Array.isArray(nuevo.evidencias)).toBe(true)
  })

  it('lanza error al crear reporte con título muy corto', () => {
    expect(() =>
      reportesService.crear({ titulo: 'Ok', descripcion: 'Descripción válida larga.', categoria: 'baches', zona: 'norte' })
    ).toThrow('El título debe tener al menos 5 caracteres.')
  })

  it('lanza error al crear reporte sin categoría', () => {
    expect(() =>
      reportesService.crear({ titulo: 'Título válido', descripcion: 'Descripción válida larga.', categoria: '', zona: 'norte' })
    ).toThrow('Debe seleccionar una categoría.')
  })

  it('filtra reportes por categoría', () => {
    const filtrados = reportesService.filtrar({ categoria: 'baches' })
    filtrados.forEach((r) => expect(r.categoria).toBe('baches'))
  })

  it('filtra reportes por búsqueda de texto', () => {
    // Reporte 1 (en_atencion, público): título "Hueco en Av. Quito..."
    const filtrados = reportesService.filtrar({ busqueda: 'hueco' })
    expect(filtrados.length).toBeGreaterThan(0)
    filtrados.forEach((r) =>
      expect(
        r.titulo.toLowerCase().includes('hueco') ||
        r.descripcion.toLowerCase().includes('hueco')
      ).toBe(true)
    )
  })

  it('ocultar un reporte lo saca de la lista pública', () => {
    // Reporte 1 está en 'en_atencion' → es público
    const antes = reportesService.listar().length
    const responsable = { id: 2, nombre: 'Mod. García', rol: 'moderador' }
    reportesService.ocultar(1, responsable)
    expect(reportesService.listar().length).toBe(antes - 1)
    reportesService.mostrar(1, responsable)
    expect(reportesService.listar().length).toBe(antes)
  })

  it('el historial de un reporte contiene entradas', () => {
    const h = reportesService.historial(1)
    expect(Array.isArray(h)).toBe(true)
    expect(h.length).toBeGreaterThan(0)
    h.forEach((e) => {
      expect(e).toHaveProperty('estado')
      expect(e).toHaveProperty('fecha')
      expect(e).toHaveProperty('responsable')
    })
  })

  it('las estadísticas incluyen porCategoria, porEstado y porZona', () => {
    const stats = reportesService.estadisticas()
    expect(stats).toHaveProperty('porCategoria')
    expect(stats).toHaveProperty('porEstado')
    expect(stats).toHaveProperty('porZona')
    expect(stats.total).toBeGreaterThan(0)
  })

  // RF05 - Sugerencia de duplicados
  it('sugerirSimilares devuelve reportes de la misma categoría y zona', () => {
    const similares = reportesService.sugerirSimilares({ categoria: 'baches', zona: 'centro', titulo: '' })
    expect(Array.isArray(similares)).toBe(true)
    similares.forEach((r) =>
      expect(r.categoria === 'baches' || r.zona === 'centro').toBe(true)
    )
  })

  it('sugerirSimilares no devuelve más de 3 resultados', () => {
    const similares = reportesService.sugerirSimilares({ categoria: 'baches', zona: 'norte', titulo: 'hueco' })
    expect(similares.length).toBeLessThanOrEqual(3)
  })

  // RF07 - Prioridad según validaciones
  it('prioridad alta con 10 o más validaciones', () => {
    const p = reportesService.prioridad(10)
    expect(p.nivel).toBe('Alta')
  })

  it('prioridad media con 5 a 9 validaciones', () => {
    const p = reportesService.prioridad(7)
    expect(p.nivel).toBe('Media')
  })

  it('prioridad baja con menos de 5 validaciones', () => {
    const p = reportesService.prioridad(2)
    expect(p.nivel).toBe('Baja')
  })
})
