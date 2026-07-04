import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// HRMS app — runs on 5174, proxies to the HRMS backend on 8788.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    host: 'localhost',
    strictPort: true,
    open: false,
    proxy: {
      '/auth': { target: 'http://127.0.0.1:8788', changeOrigin: true },
      '/api': { target: 'http://127.0.0.1:8788', changeOrigin: true },
    },
  },
})
