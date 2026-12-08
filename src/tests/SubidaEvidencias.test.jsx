import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import SubidaEvidencias from '../components/SubidaEvidencias'

describe('Evidencias fotográficas', () => {
  it('rechaza tipos no admitidos y selecciones de más de tres fotos', () => {
    const onChange = vi.fn()
    render(<SubidaEvidencias imagenes={[]} onChange={onChange} />)
    const selector = screen.getByLabelText('Seleccionar fotografías')
    fireEvent.change(selector, { target: { files: [new File(['texto'], 'archivo.txt', { type: 'text/plain' })] } })
    expect(screen.getByRole('alert')).toHaveTextContent('JPG, PNG o WebP')
    const fotos = Array.from({ length: 4 }, (_, i) => new File(['foto'], `${i}.png`, { type: 'image/png' }))
    fireEvent.change(selector, { target: { files: fotos } })
    expect(screen.getByRole('alert')).toHaveTextContent('máximo de 3')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('notifica la lectura y entrega la imagen como data URL', async () => {
    const onChange = vi.fn()
    const onProcesando = vi.fn()
    render(<SubidaEvidencias imagenes={[]} onChange={onChange} onProcesando={onProcesando} />)
    fireEvent.change(screen.getByLabelText('Seleccionar fotografías'), { target: { files: [new File(['foto de prueba'], 'foto.png', { type: 'image/png' })] } })
    expect(onProcesando).toHaveBeenCalledWith(true)
    await waitFor(() => expect(onChange).toHaveBeenCalledWith([expect.stringMatching(/^data:image\/png;base64,/)]))
    expect(onProcesando).toHaveBeenLastCalledWith(false)
  })
})
