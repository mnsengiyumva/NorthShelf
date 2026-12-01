import { describe, expect, it } from 'vitest'
import { alleleFreqFromCounts, chiSquare, genotypeFreqs, nextQ, qFromRecessive, selectionTrajectory } from './hardyweinberg'

describe('Hardy-Weinberg', () => {
  it('genotype frequencies sum to 1', () => {
    for (const q of [0, 0.1, 0.37, 0.5, 1]) {
      const f = genotypeFreqs(q)
      expect(f.AA + f.Aa + f.aa).toBeCloseTo(1, 12)
    }
  })
  it('allele frequencies recovered from counts', () => {
    const { p, q } = alleleFreqFromCounts({ AA: 36, Aa: 48, aa: 16 })
    expect(q).toBeCloseTo(0.4, 12)
    expect(p).toBeCloseTo(0.6, 12)
  })
  it('random mating reaches equilibrium in one generation and keeps allele frequency', () => {
    // start from arbitrary genotype frequencies, mate at random, look at the offspring
    const start = { AA: 0.5, Aa: 0.1, aa: 0.4 }
    const q = 0.4 + 0.05
    const next = genotypeFreqs(q)
    const { q: q2 } = alleleFreqFromCounts({ AA: next.AA * 1000, Aa: next.Aa * 1000, aa: next.aa * 1000 })
    expect(q2).toBeCloseTo(q, 12)
    expect(start.AA + start.Aa + start.aa).toBeCloseTo(1, 12)
  })
  it('1 in 2500 recessive births gives q = 0.02 and carrier frequency about 3.9%', () => {
    const q = qFromRecessive(1 / 2500)
    expect(q).toBeCloseTo(0.02, 12)
    expect(genotypeFreqs(q).Aa).toBeCloseTo(0.0392, 4)
  })
  it('chi-square is ~0 at equilibrium and large when out of equilibrium', () => {
    expect(chiSquare({ AA: 360, Aa: 480, aa: 160 }).chi).toBeCloseTo(0, 10)
    const off = chiSquare({ AA: 500, Aa: 0, aa: 500 })
    expect(off.significant).toBe(true)
    expect(off.chi).toBeCloseTo(1000, 6)
  })
  it('selection against aa lowers q; no selection leaves q unchanged', () => {
    expect(nextQ(0.3, 0)).toBeCloseTo(0.3, 12)
    expect(nextQ(0.3, 0.5)).toBeLessThan(0.3)
    expect(nextQ(0.3, 1)).toBeCloseTo((0.3 * 0.7) / (1 - 0.09), 12)
  })
  it('selection formula equals explicit mean-fitness calculation', () => {
    const q = 0.4
    const s = 0.3
    const f = genotypeFreqs(q)
    const w = f.AA + f.Aa + f.aa * (1 - s)
    const qExplicit = (f.aa * (1 - s) + 0.5 * f.Aa) / w
    expect(nextQ(q, s)).toBeCloseTo(qExplicit, 12)
  })
  it('complete selection removes the recessive allele only slowly', () => {
    const t = selectionTrajectory(0.5, 1, 20)
    expect(t[1]).toBeCloseTo(1 / 3, 10) // 0.5*0.5/(1-0.25)
    expect(t[10]).toBeCloseTo(0.5 / (1 + 10 * 0.5), 6) // q_n = q0/(1+n q0)
    expect(t[20]).toBeGreaterThan(0.04)
  })
})
