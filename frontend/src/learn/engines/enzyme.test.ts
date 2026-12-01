import { describe, expect, it } from 'vitest'
import { apparent, fitLineweaver, lineweaver, rate, substrateFor } from './enzyme'

describe('enzyme kinetics', () => {
  const e = { Vmax: 100, Km: 5 }
  it('v = Vmax/2 when S = Km and v approaches Vmax', () => {
    expect(rate(e, 5)).toBeCloseTo(50, 12)
    expect(rate(e, 1e6)).toBeCloseTo(100, 3)
    expect(rate(e, 0)).toBe(0)
  })
  it('matches the full mechanism E + S <-> ES -> E + P integrated numerically (steady state)', () => {
    const k1 = 10
    const km1 = 4
    const k2 = 6
    const Et = 0.001
    const S0 = 0.05
    const Km = (km1 + k2) / k1
    const Vmax = k2 * Et
    // simulate with small time step; sample the rate once the quasi-steady state is established
    let S = S0
    let ES = 0
    const dt = 1e-5
    let v = 0
    for (let i = 0; i < 100000; i++) {
      const E = Et - ES
      const dES = k1 * E * S - (km1 + k2) * ES
      const dS = -k1 * E * S + km1 * ES
      ES += dt * dES
      S += dt * dS
      v = k2 * ES
    }
    // at that moment S has barely changed (Et << S0), so the rate must match MM
    expect(v / rate({ Vmax, Km }, S)).toBeCloseTo(1, 2)
  })
  it('Lineweaver-Burk is a straight line with slope Km/Vmax and intercept 1/Vmax', () => {
    const pts = [1, 2, 5, 10, 20].map((S) => lineweaver(e, S))
    const slope = (pts[1].y - pts[0].y) / (pts[1].x - pts[0].x)
    expect(slope).toBeCloseTo(e.Km / e.Vmax, 10)
    expect(pts[0].y - slope * pts[0].x).toBeCloseTo(1 / e.Vmax, 10)
  })
  it('fitLineweaver recovers parameters from exact data', () => {
    const S = [0.5, 1, 2, 5, 10, 25]
    const fit = fitLineweaver(S, S.map((s) => rate(e, s)))
    expect(fit.Vmax).toBeCloseTo(100, 8)
    expect(fit.Km).toBeCloseTo(5, 8)
  })
  it('competitive inhibitor raises Km only; noncompetitive lowers Vmax only; uncompetitive lowers both', () => {
    expect(apparent(e, 'competitive', 10, 5)).toEqual({ Vmax: 100, Km: 15 })
    const nc = apparent(e, 'noncompetitive', 10, 5)
    expect(nc.Km).toBe(5)
    expect(nc.Vmax).toBeCloseTo(100 / 3, 10)
    const u = apparent(e, 'uncompetitive', 10, 5)
    expect(u.Vmax).toBeCloseTo(100 / 3, 10)
    expect(u.Km).toBeCloseTo(5 / 3, 10)
    expect(apparent(e, 'none', 10, 5)).toEqual(e)
  })
  it('a high substrate concentration overcomes a competitive inhibitor', () => {
    const c = apparent(e, 'competitive', 10, 5)
    expect(rate(c, 1e5) / c.Vmax).toBeGreaterThan(0.999)
    expect(rate(c, 5)).toBeLessThan(rate(e, 5))
  })
  it('substrateFor inverts the saturation fraction', () => {
    expect(substrateFor(e, 0.5)).toBeCloseTo(5, 12)
    expect(rate(e, substrateFor(e, 0.9)) / e.Vmax).toBeCloseTo(0.9, 12)
  })
})
