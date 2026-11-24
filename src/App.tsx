import { useCallback, useEffect, useRef, useState } from 'react'
import { LazyMotion, MotionConfig, domMax } from 'framer-motion'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import PillNav from './components/PillNav'
import Cursor from './components/Cursor'
import { ru } from './i18n'
import { getCaseBySlug } from './lib/cases'

export default function App() {
  const [toast, setToast] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const { pathname } = useLocation()
  const initial = useRef(true)
  useEffect(() => {
    const slug = pathname.startsWith('/cases/') ? decodeURIComponent(pathname.slice(7)) : ''
    const page = pathname === '/resume' ? 'Резюме' : slug ? getCaseBySlug(slug)?.title || 'Страница не найдена' : 'Продуктовый дизайнер'
    document.title = ru.name + ' · ' + page
    if (!initial.current && pathname !== '/') document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
    initial.current = false
    return () => clearTimeout(timer.current)
  }, [pathname])
  const announce = useCallback((message: string) => {
    setToast(message); clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3000)
  }, [])
  return <LazyMotion features={domMax} strict><MotionConfig reducedMotion="user">
    <a href="#main" className="skip">К основному содержимому</a>
    <Outlet context={announce}/><PillNav/><Cursor/>
    <div role="status" className={toast ? 'toast' : 'sr-only'}>{toast}</div>
    <ScrollRestoration/>
  </MotionConfig></LazyMotion>
}
