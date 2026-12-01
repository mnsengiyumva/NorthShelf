// Trigonometry on the unit circle, with exact values for the special angles.
export const toRad = (deg: number) => (deg * Math.PI) / 180
export const toDeg = (rad: number) => (rad * 180) / Math.PI
const norm360 = (d: number) => ((d % 360) + 360) % 360

export type Fn = 'sin' | 'cos' | 'tan'

export function evalFn(fn: Fn, deg: number): number {
  const r = toRad(deg)
  if (fn === 'sin') return Math.sin(r)
  if (fn === 'cos') return Math.cos(r)
  // tan is undefined at 90 and 270 degrees
  const d = norm360(deg)
  if (d === 90 || d === 270) return NaN
  return Math.tan(r)
}

export function quadrant(deg: number): 1 | 2 | 3 | 4 | 'axis' {
  const d = norm360(deg)
  if (d % 90 === 0) return 'axis'
  return d < 90 ? 1 : d < 180 ? 2 : d < 270 ? 3 : 4
}

/** Reference angle: the acute angle between the terminal arm and the x-axis. */
export function referenceAngle(deg: number): number {
  const d = norm360(deg)
  if (d <= 90) return d
  if (d <= 180) return 180 - d
  if (d <= 270) return d - 180
  return 360 - d
}

// Exact values at the first-quadrant special angles (the "table you can rebuild with two triangles").
const EXACT: Record<number, { sin: string; cos: string; tan: string }> = {
  0: { sin: '0', cos: '1', tan: '0' },
  30: { sin: '1/2', cos: '√3/2', tan: '√3/3' },
  45: { sin: '√2/2', cos: '√2/2', tan: '1' },
  60: { sin: '√3/2', cos: '1/2', tan: '√3' },
  90: { sin: '1', cos: '0', tan: 'undefined' },
}

export const isSpecial = (deg: number) => Number.isInteger(deg) && referenceAngle(deg) in EXACT

/** Signs of (cos, sin) by quadrant: "All Students Take Calculus". */
export function signs(deg: number): { sin: 1 | -1 | 0; cos: 1 | -1 | 0 } {
  const d = norm360(deg)
  const s = Math.sin(toRad(d))
  const c = Math.cos(toRad(d))
  const sg = (v: number) => (Math.abs(v) < 1e-12 ? 0 : v > 0 ? 1 : -1) as 1 | -1 | 0
  return { sin: sg(s), cos: sg(c) }
}

/** Exact value as text, from the reference angle and the quadrant's sign. */
export function exactValue(fn: Fn, deg: number): string | null {
  if (!isSpecial(deg)) return null
  const ref = referenceAngle(deg)
  const base = EXACT[ref][fn]
  if (base === 'undefined' || base === '0') return base
  const { sin, cos } = signs(deg)
  const sg = fn === 'sin' ? sin : fn === 'cos' ? cos : sin * cos
  return sg < 0 ? `−${base}` : base
}

/** Numeric value of an exact string like "−√3/2" or "1/2". */
export function parseExact(s: string): number {
  if (s === 'undefined') return NaN
  const neg = s.startsWith('−')
  const t = neg ? s.slice(1) : s
  let v: number
  const m = t.match(/^(√(\d))?(\d)?(?:\/(\d))?$/)
  if (!m) throw new Error('bad exact: ' + s)
  const root = m[2] ? Math.sqrt(Number(m[2])) : 1
  const top = m[3] ? Number(m[3]) : 1
  const bot = m[4] ? Number(m[4]) : 1
  v = (root * top) / bot
  return neg ? -v : v
}

/** All solutions of fn(theta) = k with 0 <= theta < 360, in degrees. */
export function solveEquation(fn: Fn, k: number): number[] {
  const out: number[] = []
  const add = (d: number) => {
    const v = +norm360(d).toFixed(9)
    if (!out.some((o) => Math.abs(o - v) < 1e-7)) out.push(v)
  }
  if (fn === 'sin') {
    if (Math.abs(k) > 1) return []
    const a = toDeg(Math.asin(k))
    add(a)
    add(180 - a)
  } else if (fn === 'cos') {
    if (Math.abs(k) > 1) return []
    const a = toDeg(Math.acos(k))
    add(a)
    add(360 - a)
  } else {
    const a = toDeg(Math.atan(k))
    add(a)
    add(a + 180)
  }
  return out.sort((x, y) => x - y)
}

/** Right triangle from an acute angle and one known side. */
export function solveRight(angleDeg: number, known: 'hyp' | 'opp' | 'adj', value: number) {
  const r = toRad(angleDeg)
  const hyp = known === 'hyp' ? value : known === 'opp' ? value / Math.sin(r) : value / Math.cos(r)
  return { hyp, opp: hyp * Math.sin(r), adj: hyp * Math.cos(r) }
}

export const SPECIAL_ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330]

/** Radian label for a special angle, e.g. 210 -> "7π/6". */
export function radianLabel(deg: number): string {
  const d = norm360(deg)
  if (d === 0) return '0'
  const g = gcd(d, 180)
  const n = d / g
  const m = 180 / g
  const top = n === 1 ? 'π' : `${n}π`
  return m === 1 ? top : `${top}/${m}`
}
function gcd(a: number, b: number): number {
  return b ? gcd(b, a % b) : a
}
