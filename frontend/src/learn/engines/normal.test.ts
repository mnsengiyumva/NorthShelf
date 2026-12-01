import { describe, expect, it } from 'vitest'
import { between, cdf, erf, pdf, quantile, withinK, zScore } from './normal'

describe('normal distribution', () => {
  it('known cdf values', () => {
    expect(cdf(0)).toBeCloseTo(0.5, 12)
    expect(cdf(1)).toBeCloseTo(0.8413447460685429, 10)
    expect(cdf(1.96)).toBeCloseTo(0.9750021048517795, 10)
    expect(cdf(-2.5)).toBeCloseTo(0.006209665325776, 10)
    expect(cdf(4)).toBeCloseTo(0.9999683287581669, 10)
  })
  it('erf is odd and matches known values on both branches', () => {
    expect(erf(0.5)).toBeCloseTo(0.5204998778130465, 12)
    expect(erf(3)).toBeCloseTo(0.9999779095030014, 12)
    expect(erf(-0.7)).toBeCloseTo(-erf(0.7), 14)
  })
  it('cdf agrees with numerically integrating the pdf', () => {
    for (const [mu, s, a, b] of [[0, 1, -1, 2], [100, 15, 85, 130], [5, 0.5, 4.2, 5.1]]) {
      let sum = 0
      const n = 20000
      const h = (b - a) / n
      for (let i = 0; i < n; i++) sum += pdf(a + (i + 0.5) * h, mu, s) * h
      expect(between(a, b, mu, s)).toBeCloseTo(sum, 8)
    }
  })
  it('the 68-95-99.7 rule', () => {
    expect(withinK(1)).toBeCloseTo(0.6827, 4)
    expect(withinK(2)).toBeCloseTo(0.9545, 4)
    expect(withinK(3)).toBeCloseTo(0.9973, 4)
  })
  it('quantile inverts cdf', () => {
    for (const p of [0.001, 0.05, 0.5, 0.9, 0.975]) expect(cdf(quantile(p))).toBeCloseTo(p, 10)
    expect(quantile(0.975)).toBeCloseTo(1.959964, 5)
    expect(quantile(0.9, 100, 15)).toBeCloseTo(100 + 15 * 1.2815516, 4)
  })
  it('symmetry and z-scores', () => {
    expect(cdf(-1.3) + cdf(1.3)).toBeCloseTo(1, 12)
    expect(zScore(130, 100, 15)).toBe(2)
  })
})
