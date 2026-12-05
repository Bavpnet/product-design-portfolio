import { useCallback, useLayoutEffect, useRef, type PointerEvent } from 'react'
import { animate, m, useMotionValue } from 'framer-motion'
import { ru } from '../i18n'
import { useBadgeMotion } from '../lib/useBadgeMotion'
import { badgeEyeletY, constrain, measureRig, pointUnderGrip, pose, stepPendulum, type BadgeState, type Point, type Rig } from '../lib/badgePhysics'

export function BadgeImage({ small = false }: { small?: boolean }) {
  return <img className="id-badge-image" alt="Бейдж Creative License с портретом Александры Чупковой" draggable={false}
    width="922" height="1429" src="/assets/badge-480.webp"
    srcSet="/assets/badge-216.webp 216w, /assets/badge-480.webp 480w, /assets/badge-830.webp 830w"
    sizes={small ? '80px' : '(max-width: 767px) clamp(126px, 19.4svh, 175px), min(32.2svh, 25.9vw)'}
    loading={small ? 'lazy' : 'eager'} fetchPriority={small ? 'auto' : 'high'} />
}

type Grip = { id: number; offset: Point; lastMove: number }

function finishEntryStaging() {
  document.documentElement.removeAttribute('data-badge-entry')
  document.documentElement.style.removeProperty('--badge-entry-y')
}

export default function Badge({ reduced, interactive }: { reduced: boolean; interactive: boolean }) {
  const body = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLButtonElement>(null)
  const sensor = useBadgeMotion(interactive, reduced)
  const swingOrigin = useMotionValue('50% 0px')
  const rig = useRef<Rig | null>(null)
  const state = useRef<BadgeState>({ x: 0, y: 0, vx: 0, vy: 0 })
  const grip = useRef<Grip | null>(null)
  const frame = useRef(0)
  const cancelAction = useRef<(() => void) | undefined>(undefined)
  const x = useMotionValue(0), y = useMotionValue(0), roll = useMotionValue(0)
  const strapAngle = useMotionValue(0)
  const strapLength = useMotionValue('max(100svh, 720px)')

  const paint = useCallback(() => {
    const g = rig.current, p = state.current
    if (!g) return
    const { angle, radius } = pose(p, g, reduced)
    x.set(p.x); y.set(p.y); roll.set(angle * 180 / Math.PI)
    // The eyelet is above the badge centre. When the card stays upright for
    // reduced motion, aim the strap at the anchor independently.
    const eyeletY = g.rest + p.y - g.drop
    strapAngle.set(reduced ? -Math.atan2(p.x, eyeletY) * 180 / Math.PI : 0)
    strapLength.set(Math.max(0, reduced ? Math.hypot(p.x, eyeletY) : radius - g.drop) + 'px')
  }, [reduced, x, y, roll, strapAngle, strapLength])

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current)
    frame.current = 0
    cancelAction.current?.()
    cancelAction.current = undefined
  }, [])

  const reset = useCallback(() => {
    stop()
    const id = grip.current?.id
    grip.current = null
    if (id !== undefined && handle.current?.hasPointerCapture(id)) handle.current.releasePointerCapture(id)
    state.current = { x: 0, y: 0, vx: 0, vy: 0 }
    paint()
  }, [paint, stop])

  const measure = useCallback(() => {
    const flight = body.current?.closest<HTMLElement>('.badge-flight')
    const hero = flight?.closest('section')
    if (!flight || !hero) return
    const g = measureRig(flight, hero)
    rig.current = g
    swingOrigin.set('50% ' + (g.height / 2 - g.rest) + 'px')
  }, [swingOrigin])

  useLayoutEffect(() => {
    if (sensor.canDrag) return reset
  }, [sensor.canDrag, reset])

  const settle = useCallback(() => {
    if (reduced) { reset(); return }
    let last = performance.now()
    function tick(now: number) {
      const p = state.current, g = rig.current
      if (!g) return
      const elapsed = Math.min(.05, Math.max(0, (now - last) / 1000))
      last = now
      const steps = Math.max(1, Math.ceil(elapsed * 120))
      for (let i = 0; i < steps; i++) stepPendulum(p, g, elapsed / steps)
      if (Math.hypot(p.x, p.y) < .28 && Math.hypot(p.vx, p.vy) < 3) { reset(); return }
      paint()
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [paint, reduced, reset])

  useLayoutEffect(() => {
    const card = body.current, hero = card?.closest('section')
    if (!card || !hero) return
    const image = card.querySelector('img')
    const page = document.documentElement
    function interrupt() {
      finishEntryStaging()
      reset()
    }
    function layout() {
      measure()
      const p = state.current, g = rig.current
      if (!g) return
      if (page.hasAttribute('data-badge-entry')) {
        p.y = (window.innerHeight / 2 - g.anchorY) / g.scale - g.rest
        constrain(p, g, reduced)
        page.style.setProperty('--badge-entry-y', p.y + 'px')
      }
      paint()
    }
    layout()
    if (page.hasAttribute('data-badge-entry') && interactive && !reduced && window.scrollY === 0) {
      const drop = () => {
        const g = rig.current, p = state.current
        if (!g || !page.hasAttribute('data-badge-entry')) return
        finishEntryStaging()
        const startY = p.y
        const travel = Math.min(g.height * .18, Math.max(0, g.bottom - g.height / 2 - startY))
        const duration = .2
        const action = animate(0, 1, {
          duration, ease: 'linear',
          onUpdate(t) {
            p.y = startY + travel * t * t
            p.vy = 2 * travel * t / duration
            constrain(p, g, false)
            paint()
          },
          onComplete: settle,
        })
        cancelAction.current = () => action.stop()
      }
      const ready = () => { frame.current = requestAnimationFrame(drop) }
      if (image && !image.complete) {
        image.addEventListener('load', ready, { once: true })
        image.addEventListener('error', ready, { once: true })
        cancelAction.current = () => {
          image.removeEventListener('load', ready)
          image.removeEventListener('error', ready)
        }
      } else ready()
    } else interrupt()

    const observer = new ResizeObserver(layout)
    observer.observe(hero)
    observer.observe(card)
    window.addEventListener('resize', interrupt)
    window.addEventListener('blur', interrupt)
    window.addEventListener('scroll', interrupt, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', interrupt)
      window.removeEventListener('blur', interrupt)
      window.removeEventListener('scroll', interrupt)
      reset()
    }
  }, [interactive, measure, paint, reduced, reset, settle])

  function start(event: PointerEvent<HTMLButtonElement>) {
    if (!sensor.canDrag || event.pointerType === 'touch' || !interactive || !event.isPrimary || event.button !== 0 || grip.current) return
    finishEntryStaging()
    stop()
    measure()
    const g = rig.current, p = state.current
    if (!g) return
    const dx = (event.clientX - g.anchorX) / g.scale - p.x
    const dy = (event.clientY - g.anchorY) / g.scale - g.rest - p.y
    const { angle } = pose(p, g, reduced)
    const c = Math.cos(angle), s = Math.sin(angle)
    grip.current = { id: event.pointerId, lastMove: event.timeStamp, offset: { x: c * dx + s * dy, y: -s * dx + c * dy } }
    p.vx = p.vy = 0
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    const held = grip.current, g = rig.current, p = state.current
    if (held?.id !== event.pointerId || !g) return
    const point = { x: (event.clientX - g.anchorX) / g.scale, y: (event.clientY - g.anchorY) / g.scale }
    const next = pointUnderGrip(point, held.offset, g, reduced)
    const oldX = p.x, oldY = p.y
    p.x = next.x; p.y = next.y
    constrain(p, g, reduced)
    const dt = Math.max(.004, (event.timeStamp - held.lastMove) / 1000)
    const weight = 1 - Math.exp(-dt / .035)
    const limit = g.height * 5
    p.vx += weight * (Math.max(-limit, Math.min(limit, (p.x - oldX) / dt)) - p.vx)
    p.vy += weight * (Math.max(-limit, Math.min(limit, (p.y - oldY) / dt)) - p.vy)
    held.lastMove = event.timeStamp
    paint()
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const held = grip.current
    if (held?.id !== event.pointerId) return
    grip.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    const momentum = Math.max(0, 1 - (event.timeStamp - held.lastMove) / 90)
    state.current.vx *= momentum; state.current.vy *= momentum
    settle()
  }

  function keyboardPull() {
    if (grip.current) return
    finishEntryStaging()
    stop()
    measure()
    const g = rig.current
    if (!g) return
    const p = state.current, startX = p.x, startY = p.y
    const draw = (t: number) => {
      p.x = startX + (Math.min(70, g.width * .3) - startX) * t
      p.y = startY + (g.bottom - g.height / 2 - startY) * t
      p.vx = p.vy = 0
      constrain(p, g, reduced)
      paint()
    }
    if (reduced) {
      draw(1)
      const timer = window.setTimeout(reset, 350)
      cancelAction.current = () => window.clearTimeout(timer)
    } else {
      const action = animate(0, 1, { duration: .32, ease: 'easeOut', onUpdate: draw, onComplete: settle })
      cancelAction.current = () => action.stop()
    }
  }

  const face = <><BadgeImage /><span className="sheen" aria-hidden="true" /></>
  return <>
    <m.div className="badge-swing" style={{ rotate: sensor.roll, transformOrigin: swingOrigin }}>
      <m.div ref={body} className="badge-body" style={{ x, y, rotate: roll }}>
        <m.span className="ribbon" aria-hidden="true" style={{ x: '-50%', bottom: (1 - badgeEyeletY) * 100 + '%', rotate: strapAngle, height: strapLength }}><i /></m.span>
        {sensor.canDrag
          ? <button ref={handle} className="badge-pull" type="button" disabled={!interactive} aria-label={ru.pull}
              onPointerDown={start} onPointerMove={move} onPointerUp={release}
              onPointerCancel={release} onLostPointerCapture={release}
              onClick={event => { if (event.detail === 0) keyboardPull() }}>{face}</button>
          : <m.div className="badge-pull" style={{ rotateX: sensor.pitch, originY: badgeEyeletY, transformPerspective: 650 }}>{face}</m.div>}
      </m.div>
    </m.div>
    {sensor.needsPermission && <button className="badge-enable" type="button" onClick={sensor.enable}>{ru.enableTilt}</button>}
  </>
}
