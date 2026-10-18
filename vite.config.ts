import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // `vite preview` serves the built site locally; allow the platform hostname.
  preview: { allowedHosts: true },
})
