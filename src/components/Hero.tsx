import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react'
import { m, useMotionValue, useScroll, useTransform } from 'framer-motion'
import { ru } from '../i18n'
import Badge from './Badge'
import HeroStarTrail from './HeroStarTrail'
import { Link } from 'react-router-dom'

const motionPreference = '(prefers-reduced-motion: reduce)'

function subscribeMotionPreference(notify: () => void) {
  const query = window.matchMedia(motionPreference)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

function LinkArrow() {
  return <img src="/assets/hero-link-arrow.svg" width="24" height="24" alt="" />
}

function ChipStars() {
  return <span className="chip-stars" aria-hidden="true"><i /><i /><i /></span>
}

function BracketChip({ label }: { label: string }) {
  return <><span className="chip-label">[ <img className="chip-icon" src="/assets/hero-chip-icon.webp" width="24" height="24" alt="" />{label} ]</span><ChipStars /></>
}

export default function Hero({ dock }: { dock: RefObject<HTMLDivElement | null> }) {
  const slot = useRef<HTMLDivElement>(null)
  const reduced = useSyncExternalStore(subscribeMotionPreference, () => window.matchMedia(motionPreference).matches, () => false)
  const [interactive, setInteractive] = useState(true)
  const { scrollY } = useScroll()
  const geometry = useMotionValue({ dx: 0, dy: 0, ratio: 1, until: 1000 })
  const progress = useTransform(() => Math.max(0, Math.min(1, scrollY.get() / geometry.get().until)))
  const x = useTransform(() => progress.get() * geometry.get().dx)
  const y = useTransform(() => progress.get() * geometry.get().dy)
  const scale = useTransform(() => 1 + progress.get() * (geometry.get().ratio - 1))
  const opacity = useTransform(progress, reduced ? [0,.25,.55,1] : [0,.996,1], reduced ? [1,1,0,0] : [1,1,0])
  const strapOpacity = useTransform(progress, [0, .25], [1, 0])
  const sky = useTransform(progress, [0, .35, .98], [1, .97, 0])
  const intro = useTransform(progress, [0, .15, .62], [1, 1, 0])

  useEffect(() => {
    const origin = slot.current, target = dock.current
    const rail = target?.closest<HTMLElement>('.profile-rail'), sticky = target?.parentElement
    const hero = origin?.closest('section')
    if (!origin || !target || !rail || !sticky || !hero) return
    function measure() {
      const from = origin!.getBoundingClientRect(), to = target!.getBoundingClientRect()
      const inset = to.top - sticky!.getBoundingClientRect().top
      const destTop = rail!.getBoundingClientRect().top + window.scrollY + inset
      const pin = parseFloat(getComputedStyle(sticky!).top) || 0
      geometry.set({ dx: to.left - from.left, dy: destTop - (from.top + window.scrollY), ratio: to.width / from.width, until: Math.max(1, destTop - inset - pin) })
      sync(window.scrollY)
    }
    function sync(top: number) {
      const p = top / geometry.get().until
      target!.style.opacity = reduced || p >= .996 ? '1' : '0'
      setInteractive(p < .15)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(origin); observer.observe(rail); observer.observe(sticky); observer.observe(hero)
    window.addEventListener('resize', measure)
    const unsubscribe = scrollY.on('change', sync)
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); unsubscribe(); target.style.opacity = '' }
  }, [dock, geometry, scrollY, reduced])

  return <section className="hero" id="home" aria-labelledby="hero-name">
    <h1 id="hero-name" className="sr-only">{ru.name}</h1>
    <m.div className="hero-sky" style={{ opacity: sky }} aria-hidden="true">
      <picture>
        <source media="(max-width: 767px)" srcSet="/assets/clouds-780.webp" type="image/webp" />
        <source srcSet="/assets/clouds-1672.webp" type="image/webp" />
        <img src="/assets/clouds.jpg" alt="" fetchPriority="high" />
      </picture>
    </m.div>

    <m.div className="hero-copy" style={{ opacity: intro }}>
      <header className="hero-header">
        <a className="hero-brand" href="#home" aria-label={ru.home}>
          <img src="/assets/logo-chupkova.svg" width="56" height="56" alt="" />
          <span aria-hidden="true">x</span>
          <span lang="en">Codex</span>
        </a>
        <nav className="hero-contacts" aria-label={ru.sections.contacts}>
          <a href={ru.telegram}>Telegram<span className="hero-contact-value"> (@KMnSO4)</span><LinkArrow /><ChipStars /></a>
          <a href={'mailto:' + ru.email}>Mail<span className="hero-contact-value"> ({ru.email})</span><LinkArrow /><ChipStars /></a>
          <Link to="/resume" lang="en">Resume<LinkArrow /><ChipStars /></Link>
        </nav>
      </header>
      <span className="hero-availability" lang="en"><BracketChip label="Open to work" /></span>
      <div className="hero-bio">
        <a href="#about"><BracketChip label={ru.sections.about} /></a>
        <p>{ru.bio}</p>
      </div>
      <nav className="hero-sections" aria-label="Разделы портфолио">
        <a className="hero-cases" href="#cases"><BracketChip label="Портфолио" /></a>
        <a className="hero-experience" href="#experience"><BracketChip label={ru.sections.experience} /></a>
      </nav>
    </m.div>

    <div ref={slot} className="badge-slot">
      <m.div className="badge-flight" style={{ x: reduced ? 0 : x, y: reduced ? 0 : y, scale: reduced ? 1 : scale, opacity, '--ribbon-opacity': strapOpacity } as React.ComponentProps<typeof m.div>['style']} inert={!interactive}>
        <Badge reduced={reduced} interactive={interactive} />
      </m.div>
    </div>
    <HeroStarTrail />
  </section>
}
