import react from '@vitejs/plugin-react'
import { readdirSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { LEARN, KIND_PATH } from './src/content/learn.ts'

/**
 * Emits sitemap.xml and robots.txt into the build. Absolute URLs need the site's origin, which is taken from SITE_URL,
 * SURGE_DOMAIN, or from Vercel's production URL during a Vercel build. Without either, robots.txt is emitted without a sitemap line
 * and no sitemap is written, rather than guessing a domain.
 */
function sitemap(): Plugin {
  const origin = (process.env.SITE_URL || (process.env.SURGE_DOMAIN ? `https://${process.env.SURGE_DOMAIN}` : '') || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')).replace(/\/$/, '')
  return {
    name: 'cc-sitemap',
    apply: 'build',
    generateBundle() {
      const pages = ['/', '/about', '/trade', '/settlement', '/reserves', '/reports', '/marketplace', '/protocol', '/investors', '/desk',
        '/learn', ...Object.values(KIND_PATH).map((k) => `/learn/${k}`), ...LEARN.map((e) => `/learn/${e.slug}`),
        '/docs', ...readdirSync('src/content/docs').filter((f) => f.endsWith('.md')).map((f) => `/docs/${f.replace(/\.md$/, '')}`),
        '/waitlist', '/waitlist/lp', '/status', '/contact', '/legal', '/brand']
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\nDisallow: /review\nDisallow: /api/\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}` })
      if (!origin) return
      const lastmod = new Date().toISOString().slice(0, 10)
      const urls = pages.map((p) => `  <url><loc>${origin}${p}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), sitemap()],
  // `vite preview` serves the built site locally; allow the platform hostname.
  preview: { allowedHosts: true },
})
