import { Link, useLocation } from 'react-router-dom'
import { ru, sectionIds } from '../i18n'
import { Icon } from './Icons'

export default function PillNav() {
  const { pathname } = useLocation()
  if (pathname === '/') return null
  const active = pathname === '/resume' ? 'contacts' : 'cases'
  return <nav className="pill-nav" aria-label="Разделы">
    <Link className="briefcase" to="/#cases" aria-label="Перейти к кейсам"><Icon name="briefcase" size={18}/></Link>
    {sectionIds.map(id => <Link key={id} to={'/#' + id} className={active === id ? 'selected' : undefined} aria-current={active === id ? 'location' : undefined}>
      {active === id && <span aria-hidden="true" className="nav-indicator" />}
      <span>{ru.sections[id]}</span>
    </Link>)}
  </nav>
}
