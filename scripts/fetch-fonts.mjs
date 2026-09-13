// Downloads the self-hosted font files into public/fonts when they are missing (e.g. a build host that
// receives the source without binaries). The same latin subsets are committed for normal checkouts.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const dir = new URL('../public/fonts/', import.meta.url)
const files = {
  'instrument-serif.woff2': 'https://fonts.gstatic.com/s/instrumentserif/v5/jizBRFtNs2ka5fXjeivQ4LroWlx-6zsTjmbI.woff2',
  'instrument-serif-italic.woff2': 'https://fonts.gstatic.com/s/instrumentserif/v5/jizHRFtNs2ka5fXjeivQ4LroWlx-6zAjgn7MsNo.woff2',
  'inter-var.woff2': 'https://fonts.gstatic.com/s/inter/v20/UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa25L7SUc.woff2',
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
