import { useEffect, useRef } from 'react'

type Point = { x: number; y: number }
type Star = Point & { born: number; distance: number; size: number; sprite: number; lifetime: number }
const spacing = 8
const trailLength = 300
const spriteCell = 80

export default function HeroStarTrail() {
  const layer = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = layer.current
    const hero = canvas?.closest('section')
    if (!canvas || !hero) return
    const enabled = window.matchMedia('(any-pointer: fine) and (any-hover: hover) and (prefers-reduced-motion: no-preference)')
    const sprite = new Image()
    const stars: Star[] = []
    let ctx: CanvasRenderingContext2D | null = null
    let width = 0, height = 0, frame = 0
    let previous: Point | null = null
    let distance = 0, nextStar = spacing

    function breakPath() { previous = null; nextStar = spacing }
    function clear() {
      cancelAnimationFrame(frame)
      frame = 0
      stars.length = 0
      distance = 0
      breakPath()
      ctx?.clearRect(0, 0, width, height)
    }
    function configure() {
      clear()
      if (enabled.matches && !sprite.src) sprite.src = '/assets/cursor-stars.webp'
    }
    function spawn(x: number, y: number, at: number) {
      const index = Math.floor(Math.random() * 3)
      const spread = index === 0 ? 7 : 19
      if (stars.length >= 96) stars.shift()
      stars.push({
        x: x + (Math.random() - .5) * spread,
        y: y + (Math.random() - .5) * spread,
        distance: at, born: performance.now(),
        size: index === 0 ? 21 + Math.random() * 10 : 8 + Math.random() * 12,
        sprite: index, lifetime: 520 + Math.random() * 230,
      })
    }
    function advance(point: Point) {
      if (!previous) {
        previous = point
        spawn(point.x, point.y, distance)
        return
      }
      const dx = point.x - previous.x, dy = point.y - previous.y
      const length = Math.hypot(dx, dy)
      // Skip samples that would already be beyond the visible tail on a fast move.
      if (length - nextStar > trailLength) nextStar += Math.ceil((length - nextStar - trailLength) / spacing) * spacing
      while (nextStar <= length) {
        const t = nextStar / length
        spawn(previous.x + dx * t, previous.y + dy * t, distance + nextStar)
        nextStar += spacing
      }
      nextStar -= length
      distance += length
      previous = point
    }
    function paint(now: number) {
      frame = 0
      if (!ctx) return
      ctx.clearRect(0, 0, width, height)
      for (let i = stars.length - 1; i >= 0; i--) {
        const s = stars[i]
        const age = Math.max(0, now - s.born) / s.lifetime
        const tail = 1 - (distance - s.distance) / trailLength
        if (age >= 1 || tail <= 0) { stars.splice(i, 1); continue }
        const strength = (1 - age) * tail
        const size = s.size * (.18 + .82 * Math.sqrt(strength))
        ctx.globalAlpha = strength
        ctx.drawImage(sprite, s.sprite * spriteCell, 0, spriteCell, spriteCell, s.x - size / 2, s.y - size / 2 - age * 7, size, size)
      }
      ctx.globalAlpha = 1
      if (stars.length) frame = requestAnimationFrame(paint)
    }
    function move(event: PointerEvent) {
      if (!canvas || !hero || !enabled.matches || document.hidden || event.pointerType === 'touch' || !sprite.complete || !sprite.naturalWidth) return
      const bounds = hero.getBoundingClientRect()
      if (!ctx || width !== bounds.width || height !== bounds.height) {
        clear()
        width = bounds.width; height = bounds.height
        const dpr = Math.min(window.devicePixelRatio, 1.5)
        canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr)
        ctx = canvas.getContext('2d')
        if (!ctx) return
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      const samples = event.getCoalescedEvents?.()
      for (const sample of samples?.length ? samples : [event]) {
        const x = sample.clientX - bounds.left, y = sample.clientY - bounds.top
        if (x < 0 || x >= width || y < 0 || y >= height) { breakPath(); continue }
        advance({ x, y })
      }
      if (!frame && stars.length) frame = requestAnimationFrame(paint)
    }
    configure()
    hero.addEventListener('pointermove', move, { passive: true })
    hero.addEventListener('pointerleave', breakPath)
    hero.addEventListener('pointercancel', breakPath)
    window.addEventListener('scroll', clear, { passive: true })
    window.addEventListener('resize', clear)
    window.addEventListener('blur', clear)
    document.addEventListener('visibilitychange', clear)
    enabled.addEventListener('change', configure)
    return () => {
      clear()
      hero.removeEventListener('pointermove', move)
      hero.removeEventListener('pointerleave', breakPath)
      hero.removeEventListener('pointercancel', breakPath)
      window.removeEventListener('scroll', clear)
      window.removeEventListener('resize', clear)
      window.removeEventListener('blur', clear)
      document.removeEventListener('visibilitychange', clear)
      enabled.removeEventListener('change', configure)
    }
  }, [])

  return <canvas ref={layer} className="hero-star-trail" aria-hidden="true" width={1} height={1} />
}
