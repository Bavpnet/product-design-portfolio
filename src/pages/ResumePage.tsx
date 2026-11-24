import { Link } from 'react-router-dom'
import { cases } from '../lib/cases'
import { ru } from '../i18n'
import { Header } from '../components/Identity'
import { Icon } from '../components/Icons'
export default function ResumePage() {
  return <><Header/><main id="main" className="detail resume">
    <Link to="/#contacts" className="back-link"><Icon name="back"/>{ru.sections.contacts}</Link>
    <p className="meta">Резюме</p><h1 tabIndex={-1}>{ru.name}</h1><p className="about-lead">{ru.bio}</p>
    <h2>{ru.sections.experience}</h2>{cases.map(item => <article key={item.slug}><p className="meta">{item.date} · {item.platform}</p><h3>{item.project}</h3><p>{item.title}.</p><p>{item.summary}</p></article>)}
    <h2>{ru.sections.contacts}</h2><p><a href={'mailto:' + ru.email}>{ru.email}</a> · <a href={ru.telegram}>@KMnSO4</a></p>
    <button type="button" className="button dark" onClick={() => window.print()}>Распечатать резюме</button>
  </main></>
}
