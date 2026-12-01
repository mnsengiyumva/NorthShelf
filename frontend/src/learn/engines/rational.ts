// Rational functions f(x) = a (x - z1)...(x - zm) / ((x - p1)...(x - pn)), given by roots so that holes and
// asymptotes can be found exactly by cancelling common factors.
export interface Rational {
  a: number
  zeros: number[] // numerator roots (with repeats)
  poles: number[] // denominator roots (with repeats)
}

export const evalRational = (r: Rational, x: number) => r.a * r.zeros.reduce((p, z) => p * (x - z), 1) / r.poles.reduce((p, q) => p * (x - q), 1)

export interface Analysis {
  holes: { x: number; y: number }[]
  verticalAsymptotes: number[]
  zeros: number[]
  yIntercept: number | null
  horizontal: number | null // y = value
  oblique: { slope: number; intercept: number } | null
  reduced: Rational
}

const EPS = 1e-9

export function analyse(r: Rational): Analysis {
  const zeros = [...r.zeros]
  const poles = [...r.poles]
  const holeXs: number[] = []
  // cancel one factor at a time
  for (let i = zeros.length - 1; i >= 0; i--) {
    const j = poles.findIndex((p) => Math.abs(p - zeros[i]) < EPS)
    if (j >= 0) {
      holeXs.push(zeros[i])
      zeros.splice(i, 1)
      poles.splice(j, 1)
    }
  }
  const reduced: Rational = { a: r.a, zeros, poles }
  const holes = [...new Set(holeXs.map((x) => +x.toFixed(9)))].sort((p, q) => p - q).map((x) => ({ x, y: evalRational(reduced, x) }))
  const vertical = [...new Set(poles.map((p) => +p.toFixed(9)))].sort((p, q) => p - q)
  const zs = [...new Set(zeros.map((z) => +z.toFixed(9)))].sort((p, q) => p - q)
  const m = zeros.length
  const n = poles.length
  const sum = (v: number[]) => v.reduce((s, x) => s + x, 0)
  let horizontal: number | null = null
  let oblique: Analysis['oblique'] = null
  if (m < n) horizontal = 0
  else if (m === n) horizontal = r.a
  else if (m === n + 1) oblique = { slope: r.a, intercept: r.a * (sum(poles) - sum(zeros)) }
  const atZero = poles.includes(0) ? null : evalRational(reduced, 0)
  const yInt = holeXs.some((h) => Math.abs(h) < EPS) ? null : atZero
  return { holes, verticalAsymptotes: vertical, zeros: zs, yIntercept: yInt, horizontal, oblique, reduced }
}

/** Sign of f just left and right of a vertical asymptote x = p. */
export function sidesAt(r: Rational, p: number): { left: 1 | -1; right: 1 | -1 } {
  const d = 1e-6
  return { left: evalRational(r, p - d) > 0 ? 1 : -1, right: evalRational(r, p + d) > 0 ? 1 : -1 }
}
