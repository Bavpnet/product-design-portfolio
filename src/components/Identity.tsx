import { Link, useOutletContext } from 'react-router-dom'
import { ru } from '../i18n'
import { Icon } from './Icons'

export function Header({ hero = false }: { hero?: boolean }) {
  return <header className={'masthead' + (hero ? ' on-sky' : '')}>
    <a className="brand" href="/#home" aria-label={ru.home}><img src="/assets/logo-chupkova.svg" alt="" width="44" height="44"/></a>
    <a className="contact-shortcut" href={hero ? '#contacts' : '/#contacts'}>{ru.sections.contacts}<Icon name="external" size={14}/></a>
  </header>
}

export function ContactLinks() {
  const announce = useOutletContext<(message: string) => void>()
  const arrow = <img src="/assets/profile-link-arrow.svg" width="24" height="24" alt="" />
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(ru.email)
      announce('Почта скопирована')
    } catch { announce(ru.email) }
  }
  return <nav id="contacts" className="profile-links" aria-label={ru.sections.contacts}>
    <a href={ru.telegram}>Telegram (@KMnSO4){arrow}</a>
    <div className="profile-email">
      <a href={'mailto:' + ru.email}><span>Mail ({ru.email})</span>{arrow}</a>
      <button onClick={copyEmail} type="button" title={ru.copyEmail} aria-label={ru.copyEmail}><Icon name="copy" size={16} /></button>
    </div>
    <Link to="/resume" lang="en">Resume{arrow}</Link>
  </nav>
}
