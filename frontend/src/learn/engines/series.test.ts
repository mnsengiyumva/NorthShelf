import { describe, expect, it } from 'vitest'
import { arithSum, arithTerm, converges, geomInfinite, geomSum, geomTerm, partialSums, pSeries, ratioAt, ratioTest, taylorExp, taylorSin } from './series'

describe('series', () => {
  it('arithmetic sum equals adding terms one by one', () => {
    for (const [a, d, n] of [[3, 4, 10], [-2, 0.5, 25], [100, -7, 15]]) {
      let s = 0
      for (let i = 1; i <= n; i++) s += arithTerm(a, d, i)
      expect(arithSum(a, d, n)).toBeCloseTo(s, 9)
    }
    expect(arithSum(1, 1, 100)).toBe(5050)
  })
  it('geometric sum equals adding terms one by one', () => {
    for (const [a, r, n] of [[2, 3, 8], [5, 0.5, 20], [1, -2, 11], [4, 1, 6]]) {
      let s = 0
      for (let i = 1; i <= n; i++) s += geomTerm(a, r, i)
      expect(geomSum(a, r, n)).toBeCloseTo(s, 8)
    }
  })
  it('infinite geometric series is the limit of partial sums', () => {
    const ps = partialSums((n) => geomTerm(3, 0.4, n), 200)
    expect(ps[199]).toBeCloseTo(geomInfinite(3, 0.4), 12)
    expect(geomInfinite(3, 0.4)).toBeCloseTo(5, 12)
    expect(geomInfinite(1, 1)).toBeNaN()
    expect(converges(-0.99)).toBe(true)
    expect(converges(-1)).toBe(false)
  })
  it('harmonic series grows without bound (slowly) while 1/n^2 converges to pi^2/6', () => {
    expect(partialSums((n) => 1 / n, 100000)[99999]).toBeGreaterThan(12)
    expect(partialSums((n) => 1 / (n * n), 200000)[199999]).toBeCloseTo(Math.PI ** 2 / 6, 4)
    expect(pSeries(1)).toBe('diverges')
    expect(pSeries(2)).toBe('converges')
  })
  it('ratio test verdicts agree with the behaviour of partial sums', () => {
    const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
    expect(ratioTest(ratioAt((n) => 1 / fact(n), 15))).toBe('converges')
    expect(ratioTest(ratioAt((n) => Math.pow(1.5, n), 10))).toBe('diverges')
    expect(ratioTest(1)).toBe('inconclusive')
  })
  it('Taylor series approach the true function', () => {
    expect(taylorExp(1, 15)).toBeCloseTo(Math.E, 10)
    expect(taylorExp(-2, 30)).toBeCloseTo(Math.exp(-2), 10)
    expect(taylorSin(1, 8)).toBeCloseTo(Math.sin(1), 12)
    expect(taylorSin(3, 12)).toBeCloseTo(Math.sin(3), 10)
    expect(Math.abs(taylorSin(3, 2) - Math.sin(3))).toBeGreaterThan(0.1)
  })
})
