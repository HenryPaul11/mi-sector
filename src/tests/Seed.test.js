import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { crearDatosMock } from '../data/seed'

describe('Datos de ejemplo', () => {
  it('carga siete reportes con imágenes locales y su historial', () => {
    const { reportes, historial } = crearDatosMock()
    expect(reportes).toHaveLength(7)
    for (const reporte of reportes) {
      expect(reporte.evidencias).toHaveLength(1)
      expect(existsSync(`public/mock/${reporte.categoria}.svg`)).toBe(true)
      expect(historial.some((evento) => evento.reporteId === reporte.id)).toBe(true)
    }
  })
  it('no comparte datos mutables entre inicializaciones', () => {
    const datos = crearDatosMock()
    datos.reportes[0].evidencias.length = 0
    datos.historial.length = 0
    const otros = crearDatosMock()
    expect(otros.reportes[0].evidencias).toHaveLength(1)
    expect(otros.historial.length).toBeGreaterThan(0)
  })
})
