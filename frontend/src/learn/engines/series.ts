// Sequences and series.
export const arithTerm = (a1: number, d: number, n: number) => a1 + (n - 1) * d
export const arithSum = (a1: number, d: number, n: number) => (n * (2 * a1 + (n - 1) * d)) / 2
export const geomTerm = (a1: number, r: number, n: number) => a1 * Math.pow(r, n - 1)
export const geomSum = (a1: number, r: number, n: number) => (r === 1 ? a1 * n : (a1 * (1 - Math.pow(r, n))) / (1 - r))
export const converges = (r: number) => Math.abs(r) < 1
/** Sum to infinity of a geometric series, or NaN if it diverges. */
export const geomInfinite = (a1: number, r: number) => (converges(r) ? a1 / (1 - r) : NaN)

export function partialSums(term: (n: number) => number, N: number): number[] {
  const out: number[] = []
  let s = 0
  for (let n = 1; n <= N; n++) {
    s += term(n)
    out.push(s)
  }
  return out
}

/** Ratio-test limit estimate |a_{n+1}/a_n| at large n. */
export const ratioAt = (term: (n: number) => number, n: number) => Math.abs(term(n + 1) / term(n))

export type Verdict = 'converges' | 'diverges' | 'inconclusive'
export const ratioTest = (L: number): Verdict => (L < 1 - 1e-9 ? 'converges' : L > 1 + 1e-9 ? 'diverges' : 'inconclusive')
export const pSeries = (p: number): Verdict => (p > 1 ? 'converges' : 'diverges')

/** Taylor polynomials (Maclaurin) for e^x, sin x and 1/(1-x) with the given number of terms. */
export const taylorExp = (x: number, terms: number) => {
  let s = 0
  let t = 1
  for (let n = 0; n < terms; n++) {
    s += t
    t *= x / (n + 1)
  }
  return s
}
export const taylorSin = (x: number, terms: number) => {
  let s = 0
  let t = x
  for (let n = 0; n < terms; n++) {
    s += t
    t *= (-x * x) / ((2 * n + 2) * (2 * n + 3))
  }
  return s
}
