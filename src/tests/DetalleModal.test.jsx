import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen, within, waitFor } from '@testing-library/react'
import App from '../App'

afterEach(cleanup)

describe('Detalle en modal', () => {
  it('mantiene los filtros del listado al abrir y cerrar el detalle', async () => {
    window.history.replaceState({}, '', '/reportes')
    render(<App />)
    fireEvent.change(screen.getByLabelText('Zona'), { target: { value: 'norte' } })
    fireEvent.click(screen.getByRole('button', { name: /Ver detalle del reporte:/ }))
    const modal = screen.getByRole('dialog', { name: 'Señalización vial borrada en Av. Los Álamos' })
    expect(within(modal).getByRole('img', { name: /Evidencia de/ })).toHaveAttribute('src', '/mock/senalizacion.svg')
    fireEvent.click(within(modal).getByRole('button', { name: 'Cerrar diálogo' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByLabelText('Zona')).toHaveValue('norte')
    expect(document.body.style.overflow).toBe('')
  })

  it('abre enlaces directos como modal y permite cerrar la imagen ampliada sin cerrar el detalle', () => {
    window.history.replaceState({}, '', '/reportes/1')
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Ver evidencia 1' }))
    const imagen = screen.getByRole('dialog', { name: 'Imagen ampliada' })
    fireEvent.click(within(imagen).getByRole('button', { name: 'Cerrar diálogo' }))
    expect(screen.getAllByRole('dialog')).toHaveLength(1)
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar diálogo' }))
    expect(window.location.pathname).toBe('/reportes')
    expect(document.body.style.overflow).toBe('')
  })
})
