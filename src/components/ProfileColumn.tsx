import type { RefObject } from 'react'
import { ru } from '../i18n'
import { ContactLinks } from './Identity'

export default function ProfileColumn({ dock }: { dock: RefObject<HTMLDivElement | null> }) {
  return <aside className="profile-rail" aria-label="Профиль дизайнера">
    <div className="profile-sticky">
      <div ref={dock} className="profile-badge">
        <img src="/assets/profile-license.webp" width="540" height="720" alt="Бейдж Creative License с портретом Александры Чупковой" loading="lazy" />
      </div>
      <div className="profile-copy">
        <p className="portfolio-label">[ {ru.name} ]</p>
        <p>Продуктовый дизайнер с 3+ годами опыта в&nbsp;создании сложных интерфейсов для&nbsp;веб и&nbsp;мобильных платформ: BI-системы, HR-сервисы и&nbsp;внутренние корпоративные продукты.</p>
      </div>
      <ContactLinks />
    </div>
  </aside>
}
