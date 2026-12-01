import { describe, expect, it } from 'vitest'
import { delivery, fit, hillPlot, ligandFor, saturation, switchRatio } from './hill'

describe('Hill equation', () => {
  it('half saturation at L = K, for any n', () => {
    for (const n of [1, 2.8, 4]) expect(saturation(26, 26, n)).toBeCloseTo(0.5, 12)
  })
  it('n = 1 is hyperbolic (Michaelis-Menten form)', () => {
    expect(saturation(10, 30, 1)).toBeCloseTo(10 / 40, 12)
  })
  it('ligandFor inverts saturation', () => {
    expect(saturation(ligandFor(0.9, 26, 2.8), 26, 2.8)).toBeCloseTo(0.9, 12)
  })
  it('the 10% to 90% switch is 81^(1/n)-fold', () => {
    const n = 2.8
    expect(ligandFor(0.9, 26, n) / ligandFor(0.1, 26, n)).toBeCloseTo(switchRatio(n), 10)
    expect(switchRatio(1)).toBe(81)
    expect(switchRatio(2.8)).toBeLessThan(switchRatio(1))
  })
  it('the Hill plot is a straight line of slope n', () => {
    const a = hillPlot(10, 26, 2.8)
    const b = hillPlot(60, 26, 2.8)
    expect((b.y - a.y) / (b.x - a.x)).toBeCloseTo(2.8, 10)
  })
  it('fit recovers n and K from noise-free data', () => {
    const L = [5, 10, 20, 30, 50, 80]
    const f = fit(L, L.map((l) => saturation(l, 26, 2.8)))
    expect(f.n).toBeCloseTo(2.8, 8)
    expect(f.K).toBeCloseTo(26, 6)
  })
  it('cooperative binding delivers more oxygen between lung and tissue than non-cooperative with the same K', () => {
    expect(delivery(100, 40, 26, 2.8)).toBeGreaterThan(delivery(100, 40, 26, 1))
  })
})
