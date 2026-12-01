import { describe, expect, it } from 'vitest'
import { exponentialSample, lgamma, mean, meanInterval, normalSample, rng, sampleSize, stdev, tCdf, tPdf, tQuantile } from './interval'

describe('confidence intervals', () => {
  it('lgamma: gamma(5) = 24 and gamma(1/2) = sqrt(pi)', () => {
    expect(Math.exp(lgamma(5))).toBeCloseTo(24, 8)
    expect(Math.exp(lgamma(0.5))).toBeCloseTo(Math.sqrt(Math.PI), 8)
  })
  it('t critical values match the standard table', () => {
    expect(tQuantile(0.975, 5)).toBeCloseTo(2.5706, 3)
    expect(tQuantile(0.975, 10)).toBeCloseTo(2.2281, 3)
    expect(tQuantile(0.975, 30)).toBeCloseTo(2.0423, 3)
    expect(tQuantile(0.95, 20)).toBeCloseTo(1.7247, 3)
    expect(tQuantile(0.995, 12)).toBeCloseTo(3.0545, 3)
  })
  it('t approaches the normal as degrees of freedom grow', () => {
    expect(tQuantile(0.975, 1000)).toBeCloseTo(1.9623, 3)
    expect(tCdf(0, 7)).toBeCloseTo(0.5, 12)
    expect(tCdf(1.5, 7) + tCdf(-1.5, 7)).toBeCloseTo(1, 12)
  })
  it('the density integrates to one', () => {
    let s = 0
    const h = 0.001
    for (let x = -60; x < 60; x += h) s += tPdf(x, 4) * h
    expect(s).toBeCloseTo(1, 3)
  })
  it('interval width: more data narrows it, higher confidence widens it, t is wider than z', () => {
    const a = meanInterval(50, 10, 25, 0.95, true)
    const b = meanInterval(50, 10, 100, 0.95, true)
    const c = meanInterval(50, 10, 25, 0.99, true)
    const z = meanInterval(50, 10, 25, 0.95, false)
    expect(b.margin).toBeLessThan(a.margin)
    expect(c.margin).toBeGreaterThan(a.margin)
    expect(a.margin).toBeGreaterThan(z.margin)
    expect(z.margin).toBeCloseTo((1.959964 * 10) / 5, 4)
  })
  it('sample size for a margin of error', () => {
    expect(sampleSize(15, 3, 0.95)).toBe(97)
  })
  it('CLT: the standard deviation of sample means is sigma / sqrt(n), even for a skewed population', () => {
    const r = rng(42)
    const n = 30
    const means = Array.from({ length: 5000 }, () => mean(Array.from({ length: n }, () => exponentialSample(r, 1))))
    expect(mean(means)).toBeCloseTo(1, 1)
    expect(stdev(means)).toBeCloseTo(1 / Math.sqrt(n), 2)
  })
  it('95% t intervals cover the true mean about 95% of the time', () => {
    const r = rng(7)
    let hit = 0
    const reps = 3000
    const crit = tQuantile(0.975, 11)
    for (let i = 0; i < reps; i++) {
      const xs = Array.from({ length: 12 }, () => 100 + 15 * normalSample(r))
      const margin = (crit * stdev(xs)) / Math.sqrt(12)
      if (Math.abs(mean(xs) - 100) <= margin) hit++
    }
    expect(hit / reps).toBeCloseTo(0.95, 1)
  })
})
