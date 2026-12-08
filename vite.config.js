import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import process from 'node:process'
import { copyFileSync } from 'node:fs'

export default defineConfig({
  plugins: [react(), {
    name: 'github-pages-rutas',
    apply: 'build',
    closeBundle() { copyFileSync('dist/index.html', 'dist/404.html') },
  }],
  base: process.env.VITE_BASE_PATH || '/',
  test: {
    pool: 'threads',
    environment: 'jsdom',
    setupFiles: './src/tests/setup.js',
    globals: true,
  },
})
