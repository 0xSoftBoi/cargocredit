import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // `vite preview` serves the built site in production (Railway); allow the platform hostname.
  preview: { allowedHosts: true },
})
