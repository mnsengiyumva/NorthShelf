// Conservation of energy: a block on a frictionless (or slightly rough) track, and a mass on a spring.
export const G = 9.8

export interface Track {
  id: string
  label: string
  h: (x: number) => number // height (m) at horizontal position x (m)
  x0: number
  x1: number
}

export const TRACKS: Track[] = [
  { id: 'valley', label: 'Valley', h: (x) => 0.04 * (x - 10) ** 2, x0: 0, x1: 20 },
  { id: 'hills', label: 'Two hills', h: (x) => 3.6 + 2.2 * Math.cos(0.5 * x) + 1.2 * Math.cos(0.17 * x), x0: 0, x1: 25 },
  { id: 'coaster', label: 'Roller coaster', h: (x) => 10 * Math.exp(-((x - 3) ** 2) / 6) + 3.2 * Math.exp(-((x - 13) ** 2) / 10) + 0.05 * (25 - x), x0: 0, x1: 25 },
]

export interface Release {
  m: number // kg
  xStart: number
  v0: number // m/s at start
  friction: number // constant friction force along the path, N
}

export interface EnergyPoint {
  x: number
  height: number
  pe: number
  ke: number
  loss: number
  total: number
  v: number
  reachable: boolean
}

const slope = (t: Track, x: number) => (t.h(x + 1e-5) - t.h(x - 1e-5)) / 2e-5

/** Arc length from xA to xB along the track. */
export function pathLength(t: Track, xA: number, xB: number, n = 2000): number {
  let s = 0
  const dx = (xB - xA) / n
  for (let i = 0; i < n; i++) {
    const xm = xA + (i + 0.5) * dx
    s += Math.sqrt(1 + slope(t, xm) ** 2) * Math.abs(dx)
  }
  return s
}

/** Energy bookkeeping at position x for a block released moving in the +x direction. */
export function energyAt(t: Track, r: Release, x: number): EnergyPoint {
  const h = t.h(x)
  const total = r.m * G * t.h(r.xStart) + 0.5 * r.m * r.v0 * r.v0
  const pe = r.m * G * h
  const loss = r.friction * pathLength(t, r.xStart, x)
  const ke = total - pe - loss
  return { x, height: h, pe, ke: Math.max(0, ke), loss, total, v: ke > 0 ? Math.sqrt((2 * ke) / r.m) : 0, reachable: ke >= 0 }
}

/** Furthest point reached moving in +x (the block stops where KE would become negative). */
export function stopPoint(t: Track, r: Release, n = 400): number {
  let last = r.xStart
  for (let i = 0; i <= n; i++) {
    const x = r.xStart + ((t.x1 - r.xStart) * i) / n
    if (!energyAt(t, r, x).reachable) return last
    last = x
  }
  return t.x1
}

export interface Spring {
  m: number // kg
  k: number // N/m
  A: number // amplitude, m
}
export const omega = (s: Spring) => Math.sqrt(s.k / s.m)
export const period = (s: Spring) => (2 * Math.PI) / omega(s)
export function springState(s: Spring, t: number) {
  const w = omega(s)
  const x = s.A * Math.cos(w * t)
  const v = -s.A * w * Math.sin(w * t)
  return { x, v, pe: 0.5 * s.k * x * x, ke: 0.5 * s.m * v * v, total: 0.5 * s.k * s.A * s.A }
}
