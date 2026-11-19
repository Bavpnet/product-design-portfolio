/**
 * Home board tooltips — edit label + color here.
 *
 * Keys:
 *   name  — hero name
 *   bio   — about text
 *   <case-slug> — each case card (filename without .md)
 *
 * Color accepts any CSS color: "#0d9488", "teal", "rgb(…)"
 * If a case slug is missing, `defaultCase` is used.
 */
export const tooltips = {
  name: {
    label: 'Nice to meet you!',
    color: '#0d9488',
  },
  bio: {
    label: 'About',
    color: '#2563eb',
  },

  // Case cards — key = slug from content/cases/*.md
  'SAGA BI transofrm data': {
    label: 'SAGA BI',
    color: '#ea580c',
  },
  'Teamforce redesign': {
    label: 'Teamforce',
    color: '#16a34a',
  },

  /** Fallback for any case not listed above */
  defaultCase: {
    label: 'Open case',
    color: '#0891b2',
  },
}

export function getTooltip(key) {
  return tooltips[key] || tooltips.defaultCase
}
