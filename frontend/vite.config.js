import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('leaflet')) return 'vendor-leaflet'
          if (id.includes('react-icons')) return 'vendor-icons'
          return 'vendor'
        }
      }
    }
  }
})
