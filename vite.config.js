import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Permite abrir el sitio desde otro PC cuando se usa `vite` o `vite preview` en el servidor.
  server: { host: true, port: 5173 },
  preview: { host: true, port: 80, allowedHosts: true },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTest.js',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/*.test.{js,jsx}', 'src/test/**', 'src/setupTest.js', 'src/assets/**', 'src/data/ImgProductos.js', 'src/data/imgCategoria.js', 'src/data/productos.js'],
      reporter: ['text', 'html', 'json-summary'],
    },
  },
})