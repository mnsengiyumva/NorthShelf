import { describe, expect, it } from 'vitest'
import { approxC, concentrations, slowStep, steadyStateB, timeOfMaxB } from './consecutive'
import { rk4 } from './ode'

describe('consecutive reactions', () => {
  const sim = (k1: number, k2: number, T: number) => rk4((_t, y) => [-k1 * y[0], k1 * y[0] - k2 * y[1], k2 * y[1]], [1, 0, 0], 0, T, 5000)
  it('closed form matches numerical integration', () => {
    const r = sim(0.8, 0.3, 10)
    for (const i of [250, 1000, 3000, 5000]) {
      const c = concentrations(1, 0.8, 0.3, r.t[i])
      expect(c.A).toBeCloseTo(r.y[i][0], 7)
      expect(c.B).toBeCloseTo(r.y[i][1], 7)
      expect(c.C).toBeCloseTo(r.y[i][2], 7)
    }
  })
  it('mass is conserved and equal rates case works', () => {
    const c = concentrations(2, 0.5, 0.5, 3)
    expect(c.A + c.B + c.C).toBeCloseTo(2, 12)
    const r = sim(0.5, 0.5 + 1e-13, 3)
    expect(concentrations(1, 0.5, 0.5, 3).B).toBeCloseTo(r.y.at(-1)![1], 6)
  })
  it('B peaks at the predicted time', () => {
    const k1 = 1
    const k2 = 0.4
    const t = timeOfMaxB(k1, k2)
    const peak = concentrations(1, k1, k2, t).B
    for (const dt of [-0.3, -0.05, 0.05, 0.3]) expect(concentrations(1, k1, k2, t + dt).B).toBeLessThan(peak)
  })
  it('steady-state approximation is accurate when the intermediate reacts much faster', () => {
    const k1 = 0.1
    const k2 = 10
    for (const t of [5, 10, 20]) {
      const exact = concentrations(1, k1, k2, t).B
      expect(steadyStateB(1, k1, k2, t) / exact).toBeCloseTo(1, 1)
    }
    // and poor when the intermediate is not short-lived
    const bad = concentrations(1, 1, 1.2, 2).B
    expect(Math.abs(steadyStateB(1, 1, 1.2, 2) - bad) / bad).toBeGreaterThan(0.2)
  })
  it('the overall rate is set by the slow step', () => {
    const t = 4
    const k1 = 0.5
    const k2 = 50
    expect(concentrations(1, k1, k2, t).C).toBeCloseTo(approxC(1, k1, t), 1)
    expect(slowStep(0.5, 50)).toBe('first step')
    expect(slowStep(50, 0.5)).toBe('second step')
  })
})
