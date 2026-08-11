import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/faculty/appraisal/',
  build: {
    outDir: '../server/public/appraisal',
    emptyOutDir: true
  }
})
