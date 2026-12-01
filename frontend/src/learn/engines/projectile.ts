// Projectile motion without air resistance: constant horizontal velocity, constant downward acceleration.
export const G = 9.8

export interface Launch {
  v: number // launch speed, m/s
  angle: number // degrees above horizontal
  h0: number // launch height, m
  g?: number
}

const rad = (d: number) => (d * Math.PI) / 180
export const comps = (l: Launch) => ({ vx: l.v * Math.cos(rad(l.angle)), vy: l.v * Math.sin(rad(l.angle)) })

export function position(l: Launch, t: number) {
  const g = l.g ?? G
  const { vx, vy } = comps(l)
  return { x: vx * t, y: l.h0 + vy * t - 0.5 * g * t * t, vx, vy: vy - g * t }
}

/** Time when the projectile returns to y = 0 (the positive root of the quadratic). */
export function flightTime(l: Launch): number {
  const g = l.g ?? G
  const { vy } = comps(l)
  return (vy + Math.sqrt(vy * vy + 2 * g * l.h0)) / g
}

export const range = (l: Launch) => comps(l).vx * flightTime(l)
export const timeToApex = (l: Launch) => Math.max(0, comps(l).vy / (l.g ?? G))
export function maxHeight(l: Launch): number {
  const g = l.g ?? G
  const { vy } = comps(l)
  return vy > 0 ? l.h0 + (vy * vy) / (2 * g) : l.h0
}
export function impactSpeed(l: Launch): number {
  const g = l.g ?? G
  return Math.sqrt(l.v * l.v + 2 * g * l.h0)
}

export function path(l: Launch, n = 120) {
  const T = flightTime(l)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (T * i) / n
    const p = position(l, t)
    return { t, x: p.x, y: Math.max(0, p.y) }
  })
}

/** Angle (degrees) giving the greatest range for a given speed and height, found by scanning. */
export function bestAngle(v: number, h0: number, g = G): number {
  let best = 0
  let bestR = -1
  for (let a = 0; a <= 90; a += 0.05) {
    const r = range({ v, angle: a, h0, g })
    if (r > bestR) {
      bestR = r
      best = a
    }
  }
  return +best.toFixed(2)
}
