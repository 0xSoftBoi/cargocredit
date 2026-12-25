const raw = import.meta.glob('../content/docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

export interface Doc { slug: string; title: string; md: string; group: string }

const groups: Record<string, string> = {
  '00': 'Start here', '01': 'Start here', '09': 'Start here',
  '04': 'Technical', '25': 'Technical', '05': 'Technical', '07': 'Technical', '16': 'Technical', '17': 'Technical',
  '02': 'Legal', '14': 'Legal', '03': 'Legal',
  '06': 'Capital', '10': 'Capital', '11': 'Capital', '12': 'Capital', '18': 'Capital', '19': 'Capital', '20': 'Capital', '21': 'Capital',
  '08': 'Operating', '13': 'Operating', '15': 'Operating',
  '22': 'Design', '23': 'Design', '24': 'Design',
}

export const DOCS: Doc[] = Object.entries(raw)
  .map(([path, md]) => {
    const slug = path.split('/').pop()!.replace(/\.md$/, '')
    const title = (md.match(/^#\s+(.+)$/m)?.[1] ?? slug).trim()
    return { slug, title, md, group: groups[slug.slice(0, 2)] ?? 'Other' }
  })
  .sort((a, b) => a.slug.localeCompare(b.slug))

export const GROUP_ORDER = ['Start here', 'Technical', 'Legal', 'Capital', 'Operating', 'Design', 'Other']
