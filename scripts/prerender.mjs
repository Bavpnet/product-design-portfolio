// Ship the same React homepage as HTML so the sky, badge and copy paint before JS.
import { readFile, writeFile } from 'node:fs/promises'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { createServer } from 'vite'

const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' })
try {
  const { routes } = await vite.ssrLoadModule('/src/routes.tsx')
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  const markup = renderToString(createElement(RouterProvider, { router }))
  const filename = new URL('../dist/index.html', import.meta.url)
  const template = await readFile(filename, 'utf8')
  // Keep the first paint independent of a second CSS round trip.
  const stylesheet = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/)
  if (!stylesheet) throw new Error('Production stylesheet is missing')
  const css = await readFile(new URL('.' + stylesheet[1], filename), 'utf8')
  const html = template.replace(stylesheet[0], () => '<style>' + css + '</style>')
  await writeFile(filename, html.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>'))
  router.dispose()
} finally { await vite.close() }
