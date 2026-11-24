// Positions are local CSS pixels relative to the hanging equilibrium, velocities
// are pixels/second. A 14 cm holder sets the scene's metres-to-pixels scale.
export type Point = { x: number; y: number }
export type BadgeState = Point & { vx: number; vy: number }
export type Rig = {
  rest: number; drop: number; width: number; height: number
  left: number; right: number; bottom: number
  anchorX: number; anchorY: number; scale: number
}

const gravity = 9.81
const stiffness = 220 // spring constant per unit mass (s⁻²)
const radialDamping = 5.5
const airDrag = 3.2
// The slot centre is 94 px below the top of the cropped Creative License holder.
export const badgeEyeletY = 94 / 1429
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n))

export function measureRig(frame: HTMLElement, hero: HTMLElement): Rig {
  const box = frame.getBoundingClientRect(), bounds = hero.getBoundingClientRect()
  const scale = box.height / frame.offsetHeight || 1
  const anchorX = box.left + box.width / 2, anchorY = bounds.top
  const centreY = box.top + box.height / 2
  return {
    anchorX, anchorY, scale, rest: (centreY - anchorY) / scale,
    width: box.width / scale, height: box.height / scale, drop: (.5 - badgeEyeletY) * box.height / scale,
    left: (bounds.left - anchorX) / scale, right: (bounds.right - anchorX) / scale,
    bottom: (bounds.bottom - centreY) / scale,
  }
}

export function pose(p: Point, rig: Rig, reduced: boolean) {
  const down = rig.rest + p.y
  const angle = -Math.atan2(p.x, down)
  return { angle: reduced ? 0 : angle, radius: Math.hypot(p.x, down) }
}

// Keep the grabbed point under the pointer as the card rotates about its pin.
export function pointUnderGrip(pointer: Point, grip: Point, rig: Rig, reduced: boolean): Point {
  if (reduced) return { x: pointer.x - grip.x, y: pointer.y - grip.y - rig.rest }
  const along = Math.sqrt(Math.max(0, pointer.x ** 2 + pointer.y ** 2 - grip.x ** 2))
  const radius = Math.max(rig.drop + 4, along - grip.y)
  const theta = clamp(Math.atan2(pointer.x, pointer.y) - Math.atan2(grip.x, along), -Math.PI / 2, Math.PI / 2)
  return { x: radius * Math.sin(theta), y: radius * Math.cos(theta) - rig.rest }
}

export function constrain(p: BadgeState, rig: Rig, reduced: boolean) {
  // The rotated silhouette changes as the bob moves. Project its corners back
  // inside the hero, and absorb outward velocity when a wall is reached.
  for (let i = 0; i < 8; i++) {
    const { angle } = pose(p, rig, reduced)
    const c = Math.abs(Math.cos(angle)), s = Math.abs(Math.sin(angle))
    const halfW = (c * rig.width + s * rig.height) / 2, halfH = (s * rig.width + c * rig.height) / 2
    const x = clamp(p.x, rig.left + halfW, rig.right - halfW)
    const y = clamp(p.y, -rig.rest + halfH, rig.bottom - halfH)
    if ((p.x - x) * p.vx > 0) p.vx *= -.12
    if ((p.y - y) * p.vy > 0) p.vy *= -.12
    const correction = Math.abs(x - p.x) + Math.abs(y - p.y)
    p.x = x; p.y = y
    if (correction < .05) break
  }
}

export function stepPendulum(p: BadgeState, rig: Rig, dt: number) {
  const g = gravity * rig.height / .14
  const down = rig.rest + p.y
  const radius = Math.max(1, Math.hypot(p.x, down))
  const nx = p.x / radius, ny = down / radius
  const stretch = radius - (rig.rest - g / stiffness)
  const radialSpeed = p.vx * nx + p.vy * ny
  // A slack lanyard cannot push the badge. At equilibrium its tension balances gravity.
  const tension = stretch > 0 ? Math.max(0, stiffness * stretch + radialDamping * radialSpeed) : 0
  p.vx += (-tension * nx - airDrag * p.vx) * dt
  p.vy += (g - tension * ny - airDrag * p.vy) * dt
  p.x += p.vx * dt
  p.y += p.vy * dt
  constrain(p, rig, false)
}
