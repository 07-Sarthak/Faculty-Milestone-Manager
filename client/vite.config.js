import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(() => {
  const isVercel = Boolean(process.env.VERCEL);
  return {
    plugins: [react()],
    base: isVercel ? '/' : '/faculty/appraisal/',
    build: {
      outDir: isVercel ? 'dist' : '../server/public/appraisal',
      emptyOutDir: true
    }
  }
})
