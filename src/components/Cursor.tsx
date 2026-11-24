import { useEffect, useRef } from 'react'

export default function Cursor() {
  const label = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = label.current
    if (!el) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)')
    function hide() { el!.hidden = true }
    function move(event: PointerEvent) {
      if (!fine.matches || event.pointerType !== 'mouse' || !(event.target instanceof Element) || !event.target.closest('[data-case-link]')) { hide(); return }
      el!.hidden = false; el!.style.transform = 'translate(' + (event.clientX + 12) + 'px,' + (event.clientY + 12) + 'px)'
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', hide); window.addEventListener('scroll', hide, { passive: true }); window.addEventListener('blur', hide)
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerout', hide); window.removeEventListener('scroll', hide); window.removeEventListener('blur', hide) }
  }, [])
  return <div className="case-cursor" ref={label} hidden aria-hidden="true">Смотреть</div>
}
