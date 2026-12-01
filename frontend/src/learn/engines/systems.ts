// Two linear equations in two unknowns: a1 x + b1 y = c1, a2 x + b2 y = c2.
export interface Eq {
  a: number
  b: number
  c: number
}
export type Solution = { kind: 'unique'; x: number; y: number } | { kind: 'none' } | { kind: 'infinite' }

export function solve(e1: Eq, e2: Eq): Solution {
  const det = e1.a * e2.b - e2.a * e1.b
  if (det !== 0) {
    return { kind: 'unique', x: (e1.c * e2.b - e2.c * e1.b) / det, y: (e1.a * e2.c - e2.a * e1.c) / det }
  }
  // Parallel lines (same direction). They coincide if the constants scale the same way.
  const dx = e1.c * e2.b - e2.c * e1.b
  const dy = e1.a * e2.c - e2.a * e1.c
  const zeroEq = (e: Eq) => e.a === 0 && e.b === 0
  if (zeroEq(e1) && e1.c !== 0) return { kind: 'none' }
  if (zeroEq(e2) && e2.c !== 0) return { kind: 'none' }
  if (zeroEq(e1) && zeroEq(e2)) return { kind: 'infinite' }
  return dx === 0 && dy === 0 ? { kind: 'infinite' } : { kind: 'none' }
}

/** y as a function of x for the line, or null when the line is vertical (b = 0). */
export function asFunction(e: Eq): ((x: number) => number) | null {
  if (e.b === 0) return null
  return (x) => (e.c - e.a * x) / e.b
}

export const slope = (e: Eq) => (e.b === 0 ? Infinity : -e.a / e.b)
export const yIntercept = (e: Eq) => (e.b === 0 ? NaN : e.c / e.b)

export interface EliminationStep {
  text: string
}

/**
 * Elimination of x: multiply equation 1 by m1 and equation 2 by m2 so the x coefficients are
 * opposites, then add. Returns the combined equation (0 x + B y = C) and the multipliers.
 */
export function eliminateX(e1: Eq, e2: Eq) {
  if (e1.a === 0 && e2.a === 0) return null
  const m1 = e2.a === 0 ? 0 : e2.a
  const m2 = e1.a === 0 ? 0 : -e1.a
  return { m1, m2, B: m1 * e1.b + m2 * e2.b, C: m1 * e1.c + m2 * e2.c }
}

const num = (v: number) => (Number.isInteger(v) ? String(v) : String(+v.toFixed(3)))

/** "2x − 3y = 12": zero terms dropped, coefficient 1 hidden. */
export function eqText(e: Eq): string {
  const term = (c: number, v: string, first: boolean) => {
    if (c === 0) return ''
    const abs = Math.abs(c)
    const body = (abs === 1 ? '' : num(abs)) + v
    if (first) return (c < 0 ? '−' : '') + body
    return (c < 0 ? ' − ' : ' + ') + body
  }
  const lhs = term(e.a, 'x', true) + term(e.b, 'y', e.a === 0)
  return `${lhs || '0'} = ${num(e.c)}`
}
