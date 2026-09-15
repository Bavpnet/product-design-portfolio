# Portfolio

Product design portfolio. Case studies live as Markdown in `content/cases/` and are rendered on the site.

## Commands

```bash
npm install
npm run dev
npm run build
```

## Design tokens

Edit primitives in `src/styles/primitives/`:

| File | Controls |
| --- | --- |
| `colors.css` | Grays, accent, black/white |
| `spacing.css` | Spacing scale + page gutters |
| `typography.css` | Inter + type scale |
| `radii.css` | Border radius |
| `layout.css` | Content / page max widths |

They are mapped into Tailwind via `@theme` in `src/index.css`. Use classes like `text-gray-900`, `bg-accent-50`, `px-page`, `max-w-case`.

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
