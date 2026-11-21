import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // `vite preview` serves the built site in production (Railway); allow the platform hostname.
  preview: { allowedHosts: true },
  // `npm run dev` proxies the API (REST + exchange WebSocket) to `node server.mjs dist` on :8080.
  server: { proxy: { '/api': { target: 'http://localhost:8080', ws: true, changeOrigin: true } } },
})
