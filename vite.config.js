import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Para GitHub Pages: cambiar '/misector/' por el nombre de tu repositorio
  base: process.env.NODE_ENV === 'production' ? '/misector/' : '/',
  test: {
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
    globals: true,
  },
})
