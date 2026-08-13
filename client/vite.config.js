import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/faculty/appraisal/',
  build: {
    outDir: '../server/public/appraisal',
    emptyOutDir: true
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/faculty/part-a': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/faculty/part-b': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/faculty/part-c': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/faculty/part-d': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/login': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/logout': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
