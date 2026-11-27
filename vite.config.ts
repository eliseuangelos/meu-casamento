import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// base './' = funciona em usuario.github.io e em usuario.github.io/repositorio/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: { rollupOptions: { input: { main: resolve(__dirname, 'index.html'), gerador: resolve(__dirname, 'gerador/index.html') } } },
})
