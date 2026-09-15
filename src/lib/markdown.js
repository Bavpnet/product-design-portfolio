import { visit } from 'unist-util-visit'

/** Turn `> [!HINT]` / `> [!TIP]` / `> [!NOTE]` callouts into `:::hint` directives. */
export function preprocessCallouts(markdown) {
  const lines = markdown.split('\n')
  const out = []
  let i = 0

  while (i < lines.length) {
    const headerOnly = lines[i].match(/^>\s*\[!(HINT|TIP|NOTE)\]\s*$/i)
    const headerInline = lines[i].match(/^>\s*\[!(HINT|TIP|NOTE)\]\s+(.+)\s*$/i)

    if (headerOnly || headerInline) {
      const kind = (headerOnly || headerInline)[1].toLowerCase()
      const body = []
      if (headerInline) body.push(headerInline[2])
      i += 1
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        body.push(lines[i].replace(/^>\s?/, ''))
        i += 1
      }
      out.push('')
      out.push(`:::hint{label="${kind}"}`)
      out.push(...body)
      out.push(':::')
      out.push('')
      continue
    }
    out.push(lines[i])
    i += 1
  }

  return out.join('\n')
}

/** Map container directives to custom mdast nodes react-markdown can render. */
export function remarkHintDirective() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type === 'containerDirective' && node.name === 'hint') {
        const data = node.data || (node.data = {})
        const label = node.attributes?.label || 'hint'
        data.hName = 'hint'
        data.hProperties = { label }
      }
    })
  }
}
