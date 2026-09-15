import { Link } from 'react-router-dom'
import { getAllCases } from '../lib/cases'

export default function HomePage() {
  const cases = getAllCases()

  return (
    <main className="mx-auto w-full max-w-page px-page py-10 pb-20 max-md:px-page-sm max-md:pt-6">
      <header className="mb-14 grid max-w-xl gap-3 max-md:mb-9">
        <p className="font-sans text-5xl font-bold tracking-tight text-gray-900 max-md:text-4xl">
          Alexandra Chupkova
        </p>
        <h1 className="text-sm font-medium uppercase tracking-wide text-accent-700">
          Product design cases
        </h1>
        <p className="max-w-md text-lg leading-normal text-gray-600">
          Selected work — written in Markdown, rendered as case studies.
        </p>
      </header>

      <section aria-label="Case studies">
        <ul className="flex list-none flex-col border-t border-gray-200">
          {cases.map((item, index) => (
            <li key={item.slug} className="border-b border-gray-200">
              <Link
                to={`/cases/${item.slug}`}
                className="group grid grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)] items-center gap-6 py-6 text-inherit no-underline transition-transform duration-300 hover:translate-x-1 max-md:grid-cols-1 max-md:gap-4 max-md:py-5"
              >
                {item.cover ? (
                  <img
                    className="aspect-[16/10] w-full border border-gray-200 object-cover bg-gray-100"
                    src={item.cover}
                    alt=""
                    loading="lazy"
                  />
                ) : (
                  <div
                    className="aspect-[16/10] w-full border border-gray-200 bg-gray-100"
                    aria-hidden
                  />
                )}
                <div className="grid content-center gap-2">
                  <span className="text-xs uppercase tracking-wider text-gray-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <h2 className="text-2xl font-semibold tracking-tight text-gray-900 max-md:text-xl">
                    {item.title}
                  </h2>
                  {item.summary ? (
                    <p className="max-w-[34ch] text-base leading-normal text-gray-600">
                      {item.summary}
                    </p>
                  ) : null}
                  <span className="mt-1 w-fit text-sm font-semibold uppercase tracking-wide text-accent-700 opacity-55 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 max-md:opacity-100">
                    Open case
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
