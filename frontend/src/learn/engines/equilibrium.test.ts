import { describe, expect, it } from 'vitest'
import { extentBounds, PRESETS, quotient, solveEquilibrium, type Conc, type Rxn } from './equilibrium'

const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

describe('equilibrium', () => {
  it('at the solution Q = K, for every preset and random starting mixtures', () => {
    for (const p of PRESETS) {
      const res = solveEquilibrium(p.rxn, p.start)
      expect(quotient(p.rxn, res.eq) / p.rxn.K).toBeCloseTo(1, 6)
      for (const c of res.eq) expect(c).toBeGreaterThanOrEqual(-1e-12)
    }
    const r = rnd(2)
    for (let i = 0; i < 300; i++) {
      const rxn: Rxn = { a: 1 + Math.floor(r() * 2), b: Math.floor(r() * 3), c: 1 + Math.floor(r() * 2), d: Math.floor(r() * 2), K: Math.pow(10, r() * 4 - 2) }
      const x0: Conc = [r() * 2 + 0.05, r() * 2, r() * 2, r() * 2]
      const res = solveEquilibrium(rxn, x0)
      expect(quotient(rxn, res.eq) / rxn.K).toBeCloseTo(1, 5)
      // mass balance: changes follow the coefficients
      expect(x0[0] - res.eq[0]).toBeCloseTo(rxn.a * res.xi, 9)
      expect(res.eq[2] - x0[2]).toBeCloseTo(rxn.c * res.xi, 9)
    }
  })
  it('A ⇌ B matches the closed-form answer [B] = K [A]', () => {
    const rxn: Rxn = { a: 1, b: 0, c: 1, d: 0, K: 4 }
    const res = solveEquilibrium(rxn, [1, 0, 0, 0])
    expect(res.eq[2]).toBeCloseTo(0.8, 9)
    expect(res.eq[0]).toBeCloseTo(0.2, 9)
  })
  it('2 A ⇌ B matches the quadratic formula', () => {
    // K = [B]/[A]^2, [A] = a0 - 2x, [B] = x  =>  4K x^2 - (4K a0 + 1) x + K a0^2 = 0
    const K = 3
    const a0 = 1
    const A = 4 * K
    const B = -(4 * K * a0 + 1)
    const C = K * a0 * a0
    const x = (-B - Math.sqrt(B * B - 4 * A * C)) / (2 * A)
    const res = solveEquilibrium({ a: 2, b: 0, c: 1, d: 0, K }, [a0, 0, 0, 0])
    expect(res.xi).toBeCloseTo(x, 9)
  })
  it('direction: Q < K goes forward, Q > K goes reverse, Q = K stays', () => {
    const rxn: Rxn = { a: 1, b: 0, c: 1, d: 0, K: 4 }
    expect(solveEquilibrium(rxn, [1, 0, 0.5, 0]).direction).toBe('forward')
    expect(solveEquilibrium(rxn, [0.1, 0, 3, 0]).direction).toBe('reverse')
    expect(solveEquilibrium(rxn, [1, 0, 4, 0]).direction).toBe('at equilibrium')
    expect(solveEquilibrium(rxn, [0.1, 0, 3, 0]).xi).toBeLessThan(0)
  })
  it("Le Chatelier: adding a reactant at equilibrium shifts forward; adding product shifts back", () => {
    const rxn = PRESETS[0].rxn
    const eq = solveEquilibrium(rxn, PRESETS[0].start).eq
    const more: Conc = [eq[0] + 1, eq[1], eq[2], eq[3]]
    const r1 = solveEquilibrium(rxn, more)
    expect(r1.direction).toBe('forward')
    expect(r1.eq[2]).toBeGreaterThan(eq[2])
    const moreP: Conc = [eq[0], eq[1], eq[2] + 1, eq[3]]
    const r2 = solveEquilibrium(rxn, moreP)
    expect(r2.direction).toBe('reverse')
    expect(r2.eq[2]).toBeLessThan(eq[2] + 1)
  })
  it("Le Chatelier: compressing a gas mixture favours the side with fewer molecules", () => {
    // N2 + 3 H2 <-> 2 NH3. Halving the volume doubles every concentration: Q = [NH3]^2/([N2][H2]^3) drops by 2^2/2^4 = 1/4.
    const rxn = PRESETS[0].rxn
    const eq = solveEquilibrium(rxn, PRESETS[0].start).eq
    const squeezed = eq.map((c) => 2 * c) as Conc
    expect(quotient(rxn, squeezed)).toBeCloseTo(rxn.K / 4, 9)
    expect(solveEquilibrium(rxn, squeezed).direction).toBe('forward')
  })
  it('bounds keep concentrations non-negative', () => {
    const [lo, hi] = extentBounds(PRESETS[0].rxn, PRESETS[0].start)
    expect(lo).toBeCloseTo(0, 12)
    expect(hi).toBeCloseTo(1, 12) // N2 runs out at ξ = 1; H2 at 1 as well
  })
})
