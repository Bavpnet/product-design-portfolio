import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useMotionValue } from 'framer-motion'

const desktop = '(min-width: 768px) and (hover: hover) and (pointer: fine)'
const coarse = '(pointer: coarse)'
function subscribeInput(notify: () => void) {
  const queries = [matchMedia(desktop), matchMedia(coarse)]
  queries.forEach(query => query.addEventListener('change', notify))
  return () => queries.forEach(query => query.removeEventListener('change', notify))
}
function inputMode() {
  if (matchMedia(desktop).matches) return 'drag'
  return matchMedia(coarse).matches || navigator.maxTouchPoints > 0 ? 'sensor' : 'static'
}
function subscribeVisibility(notify: () => void) {
  document.addEventListener('visibilitychange', notify)
  return () => document.removeEventListener('visibilitychange', notify)
}

type Sensor = { requestPermission?: () => Promise<string> } | undefined
type Access = { orientation: boolean; motion: boolean }
async function requestAccess(sensor: Sensor) {
  if (!sensor?.requestPermission) return !!sensor
  try { return await sensor.requestPermission() === 'granted' } catch { return false }
}

const limit = (value: number, max: number) => Math.max(-max, Math.min(max, value))
const finite = (value: number | null | undefined): value is number => typeof value === 'number' && Number.isFinite(value)
const radians = Math.PI / 180

export function useBadgeMotion(interactive: boolean, reduced: boolean) {
  const mode = useSyncExternalStore(subscribeInput, inputMode, () => 'static' as const)
  const visible = useSyncExternalStore(subscribeVisibility, () => !document.hidden, () => false)
  const active = mode === 'sensor' && interactive && !reduced && visible
  const secure = active && window.isSecureContext
  const orientation: Sensor = secure ? window.DeviceOrientationEvent as Sensor : undefined
  const motion: Sensor = secure ? window.DeviceMotionEvent as Sensor : undefined
  const [access, setAccess] = useState<Access | null>(null)
  const requesting = useRef(false)
  const needsPermission = !access && !!(orientation?.requestPermission || motion?.requestPermission)
  const readTilt = !!orientation && (access?.orientation ?? !orientation.requestPermission)
  const readShake = !!motion && (access?.motion ?? !motion.requestPermission)
  const roll = useMotionValue(0), pitch = useMotionValue(0)

  async function enable() {
    if (!needsPermission || requesting.current) return
    requesting.current = true
    // Both calls must start within the tap, before the first await.
    const [orientationAllowed, motionAllowed] = await Promise.all([requestAccess(orientation), requestAccess(motion)])
    setAccess({ orientation: orientationAllowed, motion: motionAllowed })
    requesting.current = false
  }

  useEffect(() => {
    if (!active) return
    let frame = 0, lastFrame = 0, lastKick = -Infinity
    let targetRoll = 0, targetPitch = 0, rollSpeed = 0, pitchSpeed = 0
    let neutral: { side: number; forward: number } | undefined
    let lastGravity: { x: number; y: number; z: number } | undefined
    let angle = 0
    function tick(now: number) {
      const elapsed = Math.min(.05, Math.max(0, (now - lastFrame) / 1000))
      lastFrame = now
      let x = roll.get(), y = pitch.get()
      // Angles are degrees. Substeps keep the damped pendulum stable on slow frames.
      const steps = Math.max(1, Math.ceil(elapsed * 120)), dt = elapsed / steps
      for (let i = 0; i < steps; i++) {
        rollSpeed += (52 * (targetRoll - x) - 6 * rollSpeed) * dt
        pitchSpeed += (60 * (targetPitch - y) - 11 * pitchSpeed) * dt
        x = limit(x + rollSpeed * dt, 12)
        y = limit(y + pitchSpeed * dt, 8)
      }
      if (Math.abs(x - targetRoll) + Math.abs(y - targetPitch) < .025 && Math.abs(rollSpeed) + Math.abs(pitchSpeed) < .1) {
        roll.set(targetRoll); pitch.set(targetPitch)
        rollSpeed = pitchSpeed = frame = 0
        return
      }
      roll.set(x); pitch.set(y)
      frame = requestAnimationFrame(tick)
    }
    function wake() {
      if (frame) return
      lastFrame = performance.now()
      frame = requestAnimationFrame(tick)
    }
    function reset() {
      cancelAnimationFrame(frame)
      frame = rollSpeed = pitchSpeed = targetRoll = targetPitch = 0
      roll.set(0); pitch.set(0)
      neutral = lastGravity = undefined
      lastKick = -Infinity
      angle = (window.screen.orientation?.angle ?? window.orientation ?? 0) * radians
    }
    // A small, finite swing also covers browsers that expose silent sensor APIs.
    const idle = window.setTimeout(() => { rollSpeed = 10; wake() }, 1400)
    function tilt({ beta, gamma }: DeviceOrientationEvent) {
      if (!finite(beta) || !finite(gamma)) return
      window.clearTimeout(idle)
      const b = beta * radians, g = gamma * radians
      const right = Math.cos(b) * Math.sin(g), down = Math.sin(b)
      const side = right * Math.cos(angle) + down * Math.sin(angle)
      const forward = Math.atan2(down * Math.cos(angle) - right * Math.sin(angle), Math.cos(b) * Math.cos(g))
      neutral ??= { side, forward }
      const delta = forward - neutral.forward
      const nextRoll = limit(-(side - neutral.side) * 21, 8)
      const nextPitch = limit(Math.atan2(Math.sin(delta), Math.cos(delta)) / radians * .23, 6)
      if (Math.abs(nextRoll - targetRoll) + Math.abs(nextPitch - targetPitch) < .12) return
      targetRoll = nextRoll; targetPitch = nextPitch
      wake()
    }
    function shake(event: DeviceMotionEvent) {
      let { x, y, z } = event.acceleration ?? {}
      if (!finite(x) && !finite(y) && !finite(z)) {
        const gravity = event.accelerationIncludingGravity
        if (!gravity || !finite(gravity.x) || !finite(gravity.y) || !finite(gravity.z)) return
        const previous = lastGravity
        lastGravity = { x: gravity.x, y: gravity.y, z: gravity.z }
        if (!previous) return
        x = gravity.x - previous.x; y = gravity.y - previous.y; z = gravity.z - previous.z
      }
      x = finite(x) ? x : 0; y = finite(y) ? y : 0; z = finite(z) ? z : 0
      const side = x * Math.cos(angle) - y * Math.sin(angle)
      const vertical = x * Math.sin(angle) + y * Math.cos(angle)
      const kick = [side, vertical * .65, z * .65].reduce((a, b) => Math.abs(a) >= Math.abs(b) ? a : b)
      const now = performance.now()
      if (Math.abs(kick) < 3 || now - lastKick < 160) return
      window.clearTimeout(idle)
      lastKick = now
      rollSpeed = limit(rollSpeed + limit(kick * 3, 55), 70)
      wake()
    }
    reset()
    if (readTilt) window.addEventListener('deviceorientation', tilt)
    if (readShake) window.addEventListener('devicemotion', shake)
    const screenOrientation = window.screen.orientation
    if (screenOrientation) screenOrientation.addEventListener('change', reset)
    else window.addEventListener('orientationchange', reset)
    return () => {
      window.clearTimeout(idle)
      window.removeEventListener('deviceorientation', tilt)
      window.removeEventListener('devicemotion', shake)
      screenOrientation?.removeEventListener('change', reset)
      window.removeEventListener('orientationchange', reset)
      reset()
    }
  }, [active, readTilt, readShake, roll, pitch])

  return { canDrag: mode === 'drag', roll, pitch, needsPermission, enable }
}
