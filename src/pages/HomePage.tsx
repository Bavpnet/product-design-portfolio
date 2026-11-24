import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Hero from '../components/Hero'
import ProfileColumn from '../components/ProfileColumn'
import CaseCard from '../components/CaseCard'
import { cases } from '../lib/cases'
import { ru } from '../i18n'

const employers = [
  {
    name: 'Газпром автоматизация',
    period: 'январь 2024 – декабрь 2026  (2 года 10 месяцев)',
    description: 'Компания разрабатывает IT-продукты для компаний нефтегазовой отрасли',
  },
  {
    name: 'ТИМ ФОРС',
    period: 'апрель 2023 – декабрь 2023 (9 месяцев)',
    description: <>Компания разрабатывает решения для эффективного управления и менеджмента персонала<br className="experience-break" /> в IT-компаниях</>,
    caseSlug: 'teamforce-360',
  },
]

function Experience() {
  return <section id="experience" aria-labelledby="experience-heading">
    <h2 id="experience-heading" className="portfolio-label">[ Опыт работы ]</h2>
    {employers.map(employer => {
      const project = cases.find(item => item.slug === employer.caseSlug)
      return <details className="employment" key={employer.name}>
        <summary>
          <span className="employment-copy">
            <span className="portfolio-title">{employer.name}</span>
            <span className="employment-period">{employer.period}</span>
            <span>{employer.description}</span>
          </span>
          <span className="employment-toggle"><img src="/assets/experience-plus.svg" width="18" height="18" alt="" /></span>
        </summary>
        <div className="employment-details">
          {project && <><p>{project.summary}</p><Link to={'/cases/' + project.slug}>{project.title}</Link></>}
          <a href={'mailto:' + ru.email + '?subject=' + encodeURIComponent('Опыт работы в «' + employer.name + '»')}>Обсудить опыт работы в компании</a>
        </div>
      </details>
    })}
  </section>
}

export default function HomePage() {
  const dock = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    if (!target) return
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant' }))
    return () => cancelAnimationFrame(frame)
  }, [])

  return <main id="main">
    <Hero dock={dock} />
    <div className="portfolio-body">
      <div className="portfolio-layout">
        <ProfileColumn dock={dock} />
        <div className="portfolio-feed">
          <section id="cases" aria-labelledby="cases-heading">
            <h2 id="cases-heading" className="portfolio-label">[ Портфолио ]</h2>
            <div className="portfolio-cards">
              <CaseCard title="Как мы сделали корпоративный портал и&nbsp;снизили время поиска сотрудников и&nbsp;документов более чем в 12 раз"
                emailSubject="Кейс о корпоративном портале" />
              {cases.map(item => <CaseCard key={item.slug} title={item.title} slug={item.slug} />)}
              <CaseCard title="Обновила паттерны в дизайн-системе и&nbsp;сократила время сборки типовых экранов в 2 раза" inProgress />
            </div>
          </section>
          <Experience />
          <section id="about" aria-labelledby="about-heading">
            <h2 id="about-heading" className="portfolio-label">[ Обо мне ]</h2>
            <div className="about-columns">
              <p>Люблю исследовать мир и&nbsp;путешествовать. Стараюсь перенимать опыт других стран и качать насмотренность</p>
              <div className="about-photo"><img src="/assets/about-travel.png" width="196" height="153" alt="Александра в путешествии" loading="lazy" /></div>
              <p>Закончила Университет Иннополис и имею опыт в&nbsp;написании кода, что&nbsp;помогает легко общаться с&nbsp;разработкой и внедрять ИИ в&nbsp;процесс работы</p>
              <p>Применяю продуктовый подход и навыки дизайна не&nbsp;только в работе, но и&nbsp;в&nbsp;жизни</p>
            </div>
          </section>
        </div>
      </div>
      <hr className="portfolio-end" />
    </div>
  </main>
}
