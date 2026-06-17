import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  server: {
    host: true,
    port: 5173,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: process.env.VITE_API_BASE_URL || 'http://192.168.1.9:5000',
        changeOrigin: true,
        secure: false,
      }
    }
  },

  resolve: {
    alias: {
      react: 'react',
      'react-dom': 'react-dom'
    }
  },

  optimizeDeps: {
    include: ['lucide-react']
  }
})