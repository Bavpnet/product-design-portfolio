import { Link } from 'react-router-dom'
import type { CaseStudy } from '../lib/cases'
import { ru } from '../i18n'

export function CaseCover({ item, detail = false }: { item: CaseStudy; detail?: boolean }) {
  const optimized = ['/assets/case-saga-bi.jpg','/assets/case-teamforce.jpg'].includes(item.cover)
  const base = item.cover.replace(/\.jpg$/, '')
  return <figure className={'case-cover ' + (item.nda ? 'blue-cover' : 'orange-cover')} style={{ viewTransitionName: 'cover-' + item.slug.replace(/[^a-zA-Z0-9-]/g, '-') }}>
    {item.cover && <picture>
      {optimized && <source type="image/webp" srcSet={base + '-640.webp 640w, ' + base + '-1280.webp 1280w'} sizes={detail ? '(max-width: 900px) 94vw, 960px' : '(max-width: 767px) 94vw, 64vw'} />}
      <img src={item.cover} alt={item.illustration ? (item.nda ? 'Абстрактная иллюстрация слоёв таблицы данных' : 'Иллюстрация двух мобильных экранов с наградами') : item.title} loading={detail ? 'eager' : 'lazy'} decoding="async" width="1440" height="870" />
    </picture>}
    <span className="project-mark">{item.project}</span>
    {item.illustration && <figcaption>Временная обложка</figcaption>}
  </figure>
}
export function Metrics({ item }: { item: CaseStudy }) {
  return <div className={'metrics ' + (item.nda ? 'cool' : 'warm')}>{item.metrics.map(metric => <span key={metric}>{metric}</span>)}</div>
}
type CardProps = { title: string } & (
  { slug: string; emailSubject?: never; inProgress?: never } |
  { emailSubject: string; slug?: never; inProgress?: never } |
  { inProgress: true; slug?: never; emailSubject?: never }
)

export default function CaseCard({ title, slug, emailSubject, inProgress }: CardProps) {
  const content = <>
    <div className="portfolio-cover" style={slug ? { viewTransitionName: 'cover-' + slug.replace(/[^a-zA-Z0-9-]/g, '-') } : undefined}>
      {inProgress && <span className="portfolio-label">[ В процессе ]</span>}
    </div>
    <div className="portfolio-caption">
      <h3 className="portfolio-title">{title}</h3>
      <img src="/assets/portfolio-case-arrow.svg" width="44" height="44" alt="" />
    </div>
  </>
  return <article className="portfolio-card">
    {slug ? <Link to={'/cases/' + encodeURIComponent(slug)} viewTransition data-case-link>{content}</Link>
      : emailSubject ? <a href={'mailto:' + ru.email + '?subject=' + encodeURIComponent(emailSubject)}
          aria-label={title + '. Запросить кейс по почте'} title="Запросить кейс по почте">{content}</a>
      : content}
  </article>
}
