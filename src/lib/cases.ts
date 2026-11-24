function parseValue(raw: string) {
  const value = raw.trim()
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1)
  }
  if (value === 'true') return true
  if (value === 'false') return false
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value)
  return value
}

function parseFrontmatter(raw: string) {
  const match = String(raw).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return { data: {}, content: String(raw) }
  }

  const data: Record<string, string | number | boolean> = {}
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue
    const idx = line.indexOf(':')
    if (idx === -1) continue
    const key = line.slice(0, idx).trim()
    const value = parseValue(line.slice(idx + 1))
    data[key] = value
  }

  return { data, content: match[2].trimStart() }
}

const rawModules = import.meta.glob<string>('../../content/cases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function slugFromPath(path: string) {
  return path.split('/').pop()!.replace(/\.md$/, '')
}

export const cases = Object.entries(rawModules).map(([path, raw]) => {
  const { data, content } = parseFrontmatter(raw)
  const legacySlug = slugFromPath(path)
  return {
    slug: String(data.slug || legacySlug), legacySlug,
    project: String(data.project || data.title || legacySlug),
    title: String(data.title || legacySlug), summary: String(data.summary || ''),
    description: String(data.description || ''), cover: String(data.cover || ''),
    date: String(data.date || ''), role: String(data.role || ''), platform: String(data.platform || ''),
    metrics: String(data.metrics || '').split('|').map(v => v.trim()).filter(Boolean),
    illustration: data.illustration === true, nda: data.nda === true,
    order: typeof data.order === 'number' ? data.order : 999, content,
  }
}).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))

export type CaseStudy = typeof cases[number]
export function getCaseBySlug(slug?: string) {
  return cases.find(item => item.slug === slug || item.legacySlug === slug)
}
