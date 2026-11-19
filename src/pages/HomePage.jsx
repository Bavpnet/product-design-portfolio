import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllCases } from '../lib/cases'
import { getTooltip } from '../config/tooltips'
import BoardItem from '../components/BoardItem'
import FigmaCursor from '../components/FigmaCursor'

function initialLayout(cases, width) {
  const mobile = width < 768
  const pad = mobile ? 20 : 48

  const items = {
    name: { x: pad, y: pad },
    bio: {
      x: pad,
      y: mobile ? pad + 72 : pad + 88,
    },
  }

  cases.forEach((item, index) => {
    if (mobile) {
      items[item.slug] = {
        x: pad,
        y: pad + 220 + index * 280,
        rotate: index % 2 === 0 ? -1.2 : 1.2,
      }
    } else {
      const col = index % 2
      const row = Math.floor(index / 2)
      items[item.slug] = {
        x: pad + 420 + col * 340,
        y: pad + 40 + row * 300,
        rotate: col === 0 ? -1.5 : 1.8,
      }
    }
  })

  return items
}

export default function HomePage() {
  const cases = getAllCases()
  const navigate = useNavigate()
  const layout = useMemo(
    () =>
      initialLayout(
        cases,
        typeof window !== 'undefined' ? window.innerWidth : 1200,
      ),
    [cases],
  )
  const [stack, setStack] = useState(() => [
    'name',
    'bio',
    ...cases.map((c) => c.slug),
  ])
  const [draggingId, setDraggingId] = useState(null)

  function bringFront(id) {
    setDraggingId(id)
    setStack((prev) => [...prev.filter((key) => key !== id), id])
  }

  function zFor(id) {
    const i = stack.indexOf(id)
    return i === -1 ? 1 : i + 1
  }

  const boardHeight =
    typeof window !== 'undefined' && window.innerWidth < 768
      ? Math.max(900, 260 + cases.length * 300)
      : Math.max(900, 640 + Math.ceil(cases.length / 2) * 80)

  return (
    <main
      className="relative min-h-screen w-full overflow-x-hidden"
      style={{
        minHeight: boardHeight,
        backgroundColor: '#f7f7f5',
        backgroundImage:
          'radial-gradient(circle, #d4d4d4 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      <p className="sr-only">
        Drag items freely on the board. Positions reset when you refresh the
        page. Click a case to open it.
      </p>

      <BoardItem
        id="name"
        initial={layout.name}
        zIndex={zFor('name')}
        onBringFront={bringFront}
        onDragEnd={() => setDraggingId(null)}
      >
        <FigmaCursor
          label={getTooltip('name').label}
          color={getTooltip('name').color}
          disabled={draggingId === 'name'}
        >
          <h1 className="text-display text-gray-900">Alexandra Chupkova</h1>
        </FigmaCursor>
      </BoardItem>

      <BoardItem
        id="bio"
        initial={layout.bio}
        zIndex={zFor('bio')}
        onBringFront={bringFront}
        onDragEnd={() => setDraggingId(null)}
        className="max-w-md"
      >
        <FigmaCursor
          label={getTooltip('bio').label}
          color={getTooltip('bio').color}
          disabled={draggingId === 'bio'}
        >
          <p className="text-lead text-gray-600">
            Продуктовый дизайнер с опытом создания сложных интерфейсов для веб
            и мобильных платформ: BI-системы, HR-сервисы и внутренние
            корпоративные продукты.
          </p>
        </FigmaCursor>
      </BoardItem>

      {cases.map((item, index) => (
        <BoardItem
          key={item.slug}
          id={item.slug}
          initial={{ x: layout[item.slug].x, y: layout[item.slug].y }}
          zIndex={zFor(item.slug)}
          onBringFront={bringFront}
          onDragEnd={() => setDraggingId(null)}
          onActivate={() => navigate(`/cases/${item.slug}`)}
          style={{ transform: `rotate(${layout[item.slug].rotate}deg)` }}
          className="w-[min(100%-2.5rem,20rem)]"
        >
          <FigmaCursor
            label={getTooltip(item.slug).label}
            color={getTooltip(item.slug).color}
            disabled={draggingId === item.slug}
          >
            <article className="border border-gray-300 bg-white p-3 shadow-[0_1px_0_rgba(0,0,0,0.04)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
              {item.cover ? (
                <img
                  className="aspect-[16/10] w-full border border-gray-200 object-cover bg-gray-100"
                  src={item.cover}
                  alt=""
                  loading="lazy"
                  draggable={false}
                />
              ) : (
                <div
                  className="aspect-[16/10] w-full border border-gray-200 bg-gray-100"
                  aria-hidden
                />
              )}
              <div className="mt-3 grid gap-1.5">
                <span className="text-overline uppercase text-gray-500">
                  {String(index + 1).padStart(2, '0')}
                  {item.date ? ` · ${item.date}` : ''}
                </span>
                <h2 className="text-h2 text-gray-900">{item.title}</h2>
                {item.summary ? (
                  <p className="line-clamp-3 text-caption text-gray-600">
                    {item.summary}
                  </p>
                ) : null}
              </div>
            </article>
          </FigmaCursor>
        </BoardItem>
      ))}
    </main>
  )
}
