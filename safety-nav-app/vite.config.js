import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxies OSRM requests through the dev/preview server so the browser sees
// same-origin requests, regardless of whether osrm-routed sends CORS headers.
const osrmProxy = {
  '/osrm': {
    target: 'http://localhost:5000',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/osrm/, ''),
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: { proxy: osrmProxy },
  preview: { proxy: osrmProxy },
})
