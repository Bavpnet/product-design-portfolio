function parseValue(raw) {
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

function parseFrontmatter(raw) {
  const match = String(raw).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/)
  if (!match) {
    return { data: {}, content: String(raw) }
  }

  const data = {}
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

const rawModules = import.meta.glob('../../content/cases/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function slugFromPath(path) {
  return path.split('/').pop().replace(/\.md$/, '')
}

export function getAllCases() {
  return Object.entries(rawModules)
    .map(([path, raw]) => {
      const { data, content } = parseFrontmatter(raw)
      return {
        slug: data.slug || slugFromPath(path),
        title: data.title || 'Untitled case',
        summary: data.summary || '',
        cover: data.cover || '',
        date: data.date || '',
        role: data.role || '',
        order: typeof data.order === 'number' ? data.order : 999,
        content,
      }
    })
    .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title))
}

export function getCaseBySlug(slug) {
  return getAllCases().find((item) => item.slug === slug) || null
}
