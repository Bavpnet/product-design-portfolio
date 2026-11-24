import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Header } from '../components/Identity'
import { CaseCover, Metrics } from '../components/CaseCard'
import { Icon } from '../components/Icons'
import { ru } from '../i18n'
import { getCaseBySlug } from '../lib/cases'
const MarkdownCase = lazy(() => import('../components/MarkdownCase'))

export default function CasePage() {
  const { slug } = useParams()
  const item = getCaseBySlug(slug)
  const [blurred, setBlurred] = useState(false)
  if (!item) return <><Header/><main id="main" className="detail missing"><h1>Страница не найдена</h1><Link className="button dark" to="/#cases">{ru.viewCases}</Link></main></>
  return <><Header/><main id="main" className="detail">
    <Link className="back-link" to="/#cases" viewTransition><Icon name="back" size={17}/>{ru.sections.cases}</Link>
    <p className="meta">{[item.role, item.platform, item.date].filter(Boolean).join(' · ')}</p>
    <h1 tabIndex={-1}>{item.title}</h1>
    <div className={'result-block ' + (item.nda ? 'cool' : 'warm')}><h2>Коротко о результате</h2><p>{item.summary}</p><Metrics item={item}/></div>
    <div className={blurred ? 'abstract-cover blurred' : 'abstract-cover'}><CaseCover item={item} detail/></div>
    {item.nda && <aside className="nda" aria-label="Материалы под NDA">
      <div><Icon name="lock"/><h2>Материалы под NDA</h2></div>
      <p>Здесь показана иллюстрация. Детали интерфейса можно обсудить на встрече.</p>
      <button className="text-button" aria-pressed={blurred} onClick={() => setBlurred(!blurred)}>{blurred ? 'Показать иллюстрацию' : 'Размыть иллюстрацию'}</button>
      <a className="nda-contact" href={'mailto:' + ru.email + '?subject=' + encodeURIComponent('Подробнее о модуле SAGA BI')}>Попросить показать подробнее <Icon name="external" size={15}/></a>
    </aside>}
    <div className="case-prose"><Suspense fallback={<p>Загружается текст кейса…</p>}><MarkdownCase content={item.content}/></Suspense></div>
    <p className="signature handwriting">Александра Ч.</p>
    <Link className="back-link" to="/#cases" viewTransition><Icon name="back" size={17}/>{ru.sections.cases}</Link>
  </main></>
}
