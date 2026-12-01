import { describe, expect, it } from 'vitest'
import { breakEven, convergenceRate, goldenRuleS, halfGapTime, investment, kdot, path, steadyC, steadyK, steadyY } from './solow'

const P = { s: 0.25, alpha: 0.33, n: 0.01, delta: 0.05 }

describe('Solow growth', () => {
  it('at the steady state investment equals break-even investment', () => {
    const k = steadyK(P)
    expect(investment(P, k)).toBeCloseTo(breakEven(P, k), 10)
    expect(kdot(P, k)).toBeCloseTo(0, 10)
  })
  it('capital converges to the steady state from below and above', () => {
    const k = steadyK(P)
    expect(path(P, k * 0.1, 400, 0.05).at(-1)!).toBeCloseTo(k, 3)
    expect(path(P, k * 3, 400, 0.05).at(-1)!).toBeCloseTo(k, 3)
  })
  it('a higher saving rate raises steady-state output', () => {
    expect(steadyY({ ...P, s: 0.35 })).toBeGreaterThan(steadyY(P))
  })
  it('population growth and depreciation lower steady-state capital', () => {
    expect(steadyK({ ...P, n: 0.03 })).toBeLessThan(steadyK(P))
    expect(steadyK({ ...P, delta: 0.1 })).toBeLessThan(steadyK(P))
  })
  it('the golden-rule saving rate alpha maximises steady-state consumption (brute force)', () => {
    let best = { s: 0, c: -1 }
    for (let s = 0.01; s < 0.99; s += 0.001) {
      const c = steadyC({ ...P, s })
      if (c > best.c) best = { s, c }
    }
    expect(best.s).toBeCloseTo(goldenRuleS(P), 2)
  })
  it('convergence speed: the gap to steady state shrinks at about (1 - alpha)(n + delta)', () => {
    const k = steadyK(P)
    const k0 = k * 0.9
    const T = 5
    const kt = path(P, k0, T, 0.001).at(-1)!
    const rate = -Math.log((k - kt) / (k - k0)) / T
    expect(rate).toBeCloseTo(convergenceRate(P), 2)
    expect(halfGapTime(P)).toBeCloseTo(Math.LN2 / convergenceRate(P), 12)
  })
  it('steady-state output per worker matches the closed form (s/(n+delta))^(alpha/(1-alpha))', () => {
    expect(steadyY(P)).toBeCloseTo(Math.pow(P.s / (P.n + P.delta), P.alpha / (1 - P.alpha)), 10)
  })
})
