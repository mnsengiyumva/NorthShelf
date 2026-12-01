import { describe, expect, it } from 'vitest'
import { expectedHet, fixationProbability, meanFixationTime, rng, run } from './drift'

describe('genetic drift', () => {
  it('is reproducible for a given seed', () => {
    expect(run(20, 0.5, 30, rng(1))).toEqual(run(20, 0.5, 30, rng(1)))
  })
  it('frequencies stay in [0,1] and fixed alleles stay fixed', () => {
    const t = run(10, 0.5, 400, rng(3))
    for (const p of t) expect(p >= 0 && p <= 1).toBe(true)
    const i = t.findIndex((p) => p === 0 || p === 1)
    if (i >= 0) for (const p of t.slice(i)) expect(p).toBe(t[i])
  })
  it('on average the allele frequency does not change, and the chance of fixing equals the start frequency', () => {
    const r = rng(11)
    let sum = 0
    let fixed = 0
    const reps = 4000
    for (let i = 0; i < reps; i++) {
      const t = run(25, 0.3, 300, r)
      sum += t[t.length - 1]
      if (t[t.length - 1] === 1) fixed++
    }
    expect(sum / reps).toBeCloseTo(0.3, 1)
    expect(fixed / reps).toBeCloseTo(fixationProbability(0.3), 1)
  })
  it('heterozygosity decays at about the predicted rate; smaller populations lose it faster', () => {
    const r = rng(5)
    const het = (N: number, t: number) => {
      let h = 0
      const reps = 3000
      for (let i = 0; i < reps; i++) {
        const p = run(N, 0.5, t, r)[t]
        h += 2 * p * (1 - p)
      }
      return h / reps
    }
    expect(het(20, 20) / 0.5).toBeCloseTo(expectedHet(1, 20, 20), 1)
    expect(het(10, 20)).toBeLessThan(het(50, 20))
  })
  it('formulas', () => {
    expect(expectedHet(0.5, 50, 0)).toBe(0.5)
    expect(meanFixationTime(50, 0.5)).toBeGreaterThan(meanFixationTime(25, 0.5))
  })
})
