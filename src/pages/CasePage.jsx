import { Link, useParams } from 'react-router-dom'
import { getCaseBySlug } from '../lib/cases'
import MarkdownCase from '../components/MarkdownCase'

export default function CasePage() {
  const { slug } = useParams()
  const item = getCaseBySlug(slug)

  if (!item) {
    return (
      <main className="mx-auto grid w-full max-w-case gap-4 px-page pb-20 pt-16 max-md:px-page-sm">
        <p className="text-gray-700">Case not found.</p>
        <Link to="/" className="text-accent-700 no-underline hover:underline">
          Back to portfolio
        </Link>
      </main>
    )
  }

  return (
    <main className="mx-auto w-full max-w-case px-page pb-20 pt-7 max-md:px-page-sm">
      <nav className="mb-10 flex items-baseline justify-between gap-4">
        <Link
          to="/"
          className="text-label text-accent-700 no-underline hover:underline"
        >
          ← All cases
        </Link>
        <span className="text-label text-gray-500 max-md:hidden">
          Alexandra Chupkova
        </span>
      </nav>

      <header className="mb-7 grid gap-3">
        {item.date || item.role ? (
          <p className="text-overline uppercase text-gray-500">
            {[item.date, item.role].filter(Boolean).join(' · ')}
          </p>
        ) : null}
        <h1 className="text-balance text-title text-gray-900">
          {item.title}
        </h1>
        {item.summary ? (
          <p className="max-w-xl text-lead text-gray-600">
            {item.summary}
          </p>
        ) : null}
      </header>

      {item.cover ? (
        <figure className="mb-9">
          <img
            src={item.cover}
            alt=""
            className="aspect-video w-full border border-gray-200 object-cover bg-gray-100"
          />
        </figure>
      ) : null}

      <MarkdownCase content={item.content} />
    </main>
  )
}
