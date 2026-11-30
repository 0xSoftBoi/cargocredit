// Downloads the self-hosted font files into public/fonts when they are missing (e.g. a build host that
// receives the source without binaries). The same latin subsets are committed for normal checkouts.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const dir = new URL('../public/fonts/', import.meta.url)
const files = {
  'inter-var.woff2': 'https://cdn.jsdelivr.net/npm/@fontsource-variable/inter@5.2.5/files/inter-latin-wght-normal.woff2',
  'bricolage-grotesque-var.woff2': 'https://fonts.gstatic.com/s/bricolagegrotesque/v9/3y996as8bTXq_nANBjzKo3IeZx8z6up5L-iNGQ.woff2',
  'jetbrains-mono-var.woff2': 'https://fonts.gstatic.com/s/jetbrainsmono/v24/tDbv2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKwBNntkaToggR7BYRbKPx7cwhsk.woff2',
}
mkdirSync(dir, { recursive: true })
for (const [name, url] of Object.entries(files)) {
  const target = new URL(name, dir)
  if (existsSync(target)) continue
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  writeFileSync(target, Buffer.from(await res.arrayBuffer()))
  console.log('fetched', name)
}
