import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkDirective from 'remark-directive'
import { preprocessCallouts, remarkHintDirective } from '../lib/markdown'

const VIDEO_EXT = /\.(mp4|webm|ogg|mov)(\?.*)?$/i

function Media({ src, alt }) {
  if (VIDEO_EXT.test(src || '')) {
    return (
      <figure className="my-2 mb-3">
        <video
          src={src}
          muted
          autoPlay
          loop
          playsInline
          controls
          className="aspect-video w-full border border-gray-200 object-cover bg-gray-100"
        />
        {alt ? (
          <figcaption className="mt-2 text-sm leading-snug text-gray-500">
            {alt}
          </figcaption>
        ) : null}
      </figure>
    )
  }

  return (
    <figure className="my-2 mb-3">
      <img
        src={src}
        alt={alt || ''}
        loading="lazy"
        className="block w-full border border-gray-200 bg-gray-100"
      />
      {alt ? (
        <figcaption className="mt-2 text-sm leading-snug text-gray-500">
          {alt}
        </figcaption>
      ) : null}
    </figure>
  )
}

const components = {
  h1: ({ children }) => (
    <h1 className="text-balance text-3xl font-bold tracking-tight text-gray-900">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-6 text-balance text-2xl font-semibold tracking-tight text-gray-900">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-4 text-xl font-semibold text-gray-900">{children}</h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-3 text-base font-semibold text-gray-600">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="text-base leading-relaxed text-gray-700">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="flex list-disc flex-col gap-2 pl-5 text-gray-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="flex list-decimal flex-col gap-2 pl-5 text-gray-700">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-base leading-relaxed marker:text-accent-600">
      {children}
    </li>
  ),
  a: ({ href, children }) => (
    <a
      className="text-accent-700 underline underline-offset-4"
      href={href}
      target="_blank"
      rel="noreferrer"
    >
      {children}
    </a>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-gray-900">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  hr: () => <hr className="my-4 border-0 border-t border-gray-200" />,
  blockquote: ({ children }) => (
    <blockquote className="my-1 border-l-[3px] border-accent-600 py-1 pl-4 text-xl italic leading-snug text-gray-900">
      {children}
    </blockquote>
  ),
  img: ({ src, alt }) => <Media src={src} alt={alt} />,
  hint: ({ children, label = 'hint' }) => (
    <aside
      className="grid gap-1 border border-accent-200 bg-accent-50 px-4 py-4"
      role="note"
    >
      <span className="text-xs font-bold uppercase tracking-wider text-accent-700">
        {label}
      </span>
      <div className="text-gray-900 [&_p]:m-0 [&_p]:text-gray-900">{children}</div>
    </aside>
  ),
}

export default function MarkdownCase({ content }) {
  const prepared = preprocessCallouts(content)

  return (
    <article className="flex max-w-content flex-col gap-5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkDirective, remarkHintDirective]}
        components={components}
      >
        {prepared}
      </ReactMarkdown>
    </article>
  )
}
