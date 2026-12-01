// Motion in one dimension with piecewise constant acceleration, and the "suvat" equation solver.
export interface Segment {
  dur: number // seconds
  a: number // m/s^2
}
export interface Motion {
  x0: number
  v0: number
  segments: Segment[]
}
export interface State {
  t: number
  x: number
  v: number
  a: number
}

export const totalTime = (m: Motion) => m.segments.reduce((s, g) => s + g.dur, 0)

/** Exact position, velocity and acceleration at time t (clamped to the motion). */
export function stateAt(m: Motion, t: number): State {
  let x = m.x0
  let v = m.v0
  let t0 = 0
  const tt = Math.max(0, Math.min(t, totalTime(m)))
  for (const g of m.segments) {
    if (tt <= t0 + g.dur) {
      const d = tt - t0
      return { t: tt, x: x + v * d + 0.5 * g.a * d * d, v: v + g.a * d, a: g.a }
    }
    x += v * g.dur + 0.5 * g.a * g.dur * g.dur
    v += g.a * g.dur
    t0 += g.dur
  }
  const last = m.segments[m.segments.length - 1]
  return { t: tt, x, v, a: last ? last.a : 0 }
}

export function sample(m: Motion, n = 400): State[] {
  const T = totalTime(m)
  return Array.from({ length: n + 1 }, (_, i) => stateAt(m, (T * i) / n))
}

/** Displacement is the net change in position, distance is the total path length. */
export function distanceTravelled(m: Motion, n = 4000): number {
  const T = totalTime(m)
  let d = 0
  let prev = stateAt(m, 0).x
  for (let i = 1; i <= n; i++) {
    const x = stateAt(m, (T * i) / n).x
    d += Math.abs(x - prev)
    prev = x
  }
  return d
}

export const PRESETS: { id: string; label: string; note: string; motion: Motion }[] = [
  {
    id: 'car',
    label: 'Car: speed up, cruise, brake',
    note: 'Accelerates at 2 m/s² for 5 s, cruises for 5 s, then brakes at −2.5 m/s² to a stop.',
    motion: { x0: 0, v0: 0, segments: [{ dur: 5, a: 2 }, { dur: 5, a: 0 }, { dur: 4, a: -2.5 }] },
  },
  {
    id: 'ball',
    label: 'Ball thrown straight up',
    note: 'Thrown up at 20 m/s. Gravity gives a constant a = −9.8 m/s² the whole time, even at the top.',
    motion: { x0: 0, v0: 20, segments: [{ dur: 4.08, a: -9.8 }] },
  },
  {
    id: 'turn',
    label: 'Runner turns around',
    note: 'Runs forward, brakes, reverses and speeds back the other way.',
    motion: { x0: 0, v0: 4, segments: [{ dur: 4, a: -2 }, { dur: 4, a: 0 }, { dur: 3, a: 1.5 }] },
  },
]

export interface Suvat {
  s: number
  u: number
  v: number
  a: number
  t: number
}
export type SuvatKey = keyof Suvat

const EPS = 1e-9

/**
 * Given exactly three of s (displacement), u (initial speed), v (final speed), a, t,
 * find every consistent complete set. Several equations can give two answers (a square root
 * or a quadratic), so the result is a list.
 */
export function solveSuvat(known: Partial<Suvat>): Suvat[] {
  const keys = Object.keys(known) as SuvatKey[]
  if (keys.length !== 3) return []
  const { s, u, v, a, t } = known
  const out: Suvat[] = []
  const push = (c: Partial<Suvat>) => {
    const full = { ...known, ...c } as Suvat
    if ([full.s, full.u, full.v, full.a, full.t].every(Number.isFinite) && full.t >= -EPS) {
      if (!out.some((o) => Math.abs(o.s - full.s) < 1e-7 && Math.abs(o.u - full.u) < 1e-7 && Math.abs(o.v - full.v) < 1e-7 && Math.abs(o.t - full.t) < 1e-7)) out.push(full)
    }
  }
  const has = (...k: SuvatKey[]) => k.every((x) => keys.includes(x))
  if (has('u', 'v', 't')) push({ a: (v! - u!) / t!, s: ((u! + v!) / 2) * t! })
  else if (has('u', 'a', 't')) push({ v: u! + a! * t!, s: u! * t! + 0.5 * a! * t! * t! })
  else if (has('v', 'a', 't')) push({ u: v! - a! * t!, s: v! * t! - 0.5 * a! * t! * t! })
  else if (has('u', 'v', 'a')) push({ t: (v! - u!) / a!, s: (v! * v! - u! * u!) / (2 * a!) })
  else if (has('u', 'v', 's')) push({ a: (v! * v! - u! * u!) / (2 * s!), t: (2 * s!) / (u! + v!) })
  else if (has('u', 'a', 's')) {
    const d = u! * u! + 2 * a! * s!
    if (d >= 0) {
      const r = Math.sqrt(d)
      for (const vv of d === 0 ? [0] : [r, -r]) push({ v: vv, t: (vv - u!) / a! })
    }
  } else if (has('v', 'a', 's')) {
    const d = v! * v! - 2 * a! * s!
    if (d >= 0) {
      const r = Math.sqrt(d)
      for (const uu of d === 0 ? [0] : [r, -r]) push({ u: uu, t: (v! - uu) / a! })
    }
  } else if (has('u', 's', 't')) push({ a: (2 * (s! - u! * t!)) / (t! * t!), v: 2 * (s! / t!) - u! })
  else if (has('v', 's', 't')) push({ a: (2 * (v! * t! - s!)) / (t! * t!), u: 2 * (s! / t!) - v! })
  else if (has('a', 's', 't')) {
    const uu = (s! - 0.5 * a! * t! * t!) / t!
    push({ u: uu, v: uu + a! * t! })
  }
  return out
}

/** Which equation the solver used, in words. */
export function equationFor(keys: SuvatKey[]): string {
  const k = [...keys].sort().join('')
  const table: Record<string, string> = {
    tuv: 's = ½(u + v)t  (then a = (v − u)/t)',
    atu: 'v = u + at  and  s = ut + ½at²',
    atv: 'u = v − at  and  s = vt − ½at²',
    auv: 'v² = u² + 2as  and  v = u + at',
    suv: 'v² = u² + 2as  (solve for a, then t)',
    asu: 'v² = u² + 2as  (a square root: two possible v)',
    asv: 'v² = u² + 2as  (a square root: two possible u)',
    stu: 's = ut + ½at²  (solve for a)',
    stv: 's = vt − ½at²  (solve for a)',
    ast: 's = ut + ½at²  (solve for u)',
  }
  return table[k] ?? ''
}
