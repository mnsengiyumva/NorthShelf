// Chemical equilibrium for a A + b B ⇌ c C + d D (any coefficient may be 0 except a and c >= 1).
export interface Rxn {
  a: number
  b: number
  c: number
  d: number
  K: number
}
export type Conc = [number, number, number, number] // [A], [B], [C], [D] in mol/L

export function quotient(r: Rxn, x: Conc): number {
  const num = Math.pow(x[2], r.c) * Math.pow(x[3], r.d)
  const den = Math.pow(x[0], r.a) * Math.pow(x[1], r.b)
  return den === 0 ? Infinity : num / den
}

const shift = (r: Rxn, x0: Conc, xi: number): Conc => [x0[0] - r.a * xi, x0[1] - r.b * xi, x0[2] + r.c * xi, x0[3] + r.d * xi]

/** Allowed range of the extent ξ: every concentration must stay >= 0. */
export function extentBounds(r: Rxn, x0: Conc): [number, number] {
  let lo = -Infinity
  let hi = Infinity
  const co = [-r.a, -r.b, r.c, r.d]
  co.forEach((cf, i) => {
    if (cf === 0) return
    const lim = -x0[i] / cf
    if (cf > 0) lo = Math.max(lo, lim)
    else hi = Math.min(hi, lim)
  })
  return [lo, hi]
}

export interface EqResult {
  xi: number // extent of reaction from the starting mixture
  eq: Conc
  Q0: number
  direction: 'forward' | 'reverse' | 'at equilibrium'
}

/** Solve Q(ξ) = K by bisection (Q increases with ξ). */
export function solveEquilibrium(r: Rxn, x0: Conc): EqResult {
  const [lo0, hi0] = extentBounds(r, x0)
  const Q0 = quotient(r, x0)
  let lo = lo0
  let hi = hi0
  // Q is 0 at the lower bound (a product runs out) and infinite at the upper bound (a reactant runs out)
  for (let i = 0; i < 400; i++) {
    const mid = (lo + hi) / 2
    const q = quotient(r, shift(r, x0, mid))
    if (q < r.K) lo = mid
    else hi = mid
  }
  const xi = (lo + hi) / 2
  const eq = shift(r, x0, xi)
  const direction = Math.abs(Q0 - r.K) <= 1e-9 * r.K ? 'at equilibrium' : Q0 < r.K ? 'forward' : 'reverse'
  return { xi, eq, Q0, direction }
}

export const PRESETS: { id: string; label: string; rxn: Rxn; names: [string, string, string, string]; start: Conc; note: string }[] = [
  { id: 'haber', label: 'N₂ + 3 H₂ ⇌ 2 NH₃', rxn: { a: 1, b: 3, c: 2, d: 0, K: 0.5 }, names: ['N₂', 'H₂', 'NH₃', '—'], start: [1, 3, 0, 0], note: 'The Haber process. Four molecules of gas become two, so pressure favours the right-hand side.' },
  { id: 'simple', label: 'A ⇌ B', rxn: { a: 1, b: 0, c: 1, d: 0, K: 4 }, names: ['A', '—', 'B', '—'], start: [1, 0, 0, 0], note: 'The simplest case: at equilibrium [B]/[A] = K.' },
  { id: 'hi', label: 'H₂ + I₂ ⇌ 2 HI', rxn: { a: 1, b: 1, c: 2, d: 0, K: 50 }, names: ['H₂', 'I₂', 'HI', '—'], start: [1, 1, 0, 0], note: 'A classic equilibrium with the same number of gas molecules on each side.' },
  { id: 'ester', label: 'Acid + alcohol ⇌ ester + water', rxn: { a: 1, b: 1, c: 1, d: 1, K: 4 }, names: ['Acid', 'Alcohol', 'Ester', 'Water'], start: [1, 1, 0, 0], note: 'Esterification, with K ≈ 4.' },
]
