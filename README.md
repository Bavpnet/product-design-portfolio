# Portfolio

Product design portfolio. Case studies live as Markdown in `content/cases/` and are rendered on the site.

## Commands

```bash
npm install
npm run dev
npm run build
```

## Design tokens

All Tailwind utilities are driven by primitives in `src/styles/primitives/`:

| File | Controls | Example classes |
| --- | --- | --- |
| `colors.css` | Grays, accent, black/white | `text-gray-900`, `bg-accent-50` |
| `spacing.css` | Spacing scale + page gutters | `p-4`, `gap-6`, `px-page` |
| `typography.css` | Text styles (`text-h1`, `text-lead`, …) | `text-h2`, `text-body-relaxed` |
| `radii.css` | Border radius | `rounded-md` |
| `layout.css` | Max widths + semantic widths | `max-w-md`, `max-w-page`, `max-w-summary` |

**Example:** `max-w-md` → edit `--p-max-w-md` in `layout.css` (default `28rem`).

Primitives are mapped to Tailwind in `src/index.css` via `@theme`. Change a primitive → all related utilities update.

## Add a case

1. Create `content/cases/your-case.md`
2. Put images/videos in `public/cases/...`
3. The home page picks it up automatically

### Frontmatter

```yaml
---
title: Case title
summary: One-line description
cover: /cases/your-case/cover.jpg
date: 2025
role: Product designer
order: 1
---
```

### Markdown features

| Element | Syntax |
| --- | --- |
| Headings | `#` `##` `###` `####` |
| Lists | `- item` or `1. item` |
| Quote | `> Quoted text` |
| Hint | `> [!HINT]` then `> hint body` (also `[!TIP]` / `[!NOTE]`) |
| Photo | `![Caption](/path/to/image.jpg)` |
| Video (muted) | `![Caption](/path/to/video.mp4)` |

Videos use the image syntax with `.mp4`, `.webm`, `.ogg`, or `.mov`. They render muted, autoplay, looping, with controls.
