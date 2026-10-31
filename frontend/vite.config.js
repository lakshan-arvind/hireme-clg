import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// HIREME_API_TARGET lets test runs point the proxy at an isolated backend.
const apiTarget = process.env.HIREME_API_TARGET || 'http://127.0.0.1:8000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 3000,
    host: '127.0.0.1',
    // Fail loudly if 3000 is taken instead of silently moving to another port,
    // which leaves open tabs with a broken HMR WebSocket.
    strictPort: true,
    open: false,
    proxy: {
      '/api/v1': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: Number(process.env.HIREME_PREVIEW_PORT) || 3000,
    host: '127.0.0.1',
    proxy: {
      '/api/v1': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
})
