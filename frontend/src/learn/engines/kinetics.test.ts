import { describe, expect, it } from 'vitest'
import { activationEnergy, arrhenius, conc, fitOrder, halfLife, kFromSlope, linearFit, type Order } from './kinetics'

/** Independent check: integrate the rate law d[A]/dt = -k [A]^n with small steps. */
function euler(order: Order, k: number, A0: number, tEnd: number, dt = 1e-5) {
  let A = A0
  for (let t = 0; t < tEnd; t += dt) A = Math.max(0, A - k * Math.pow(A, order) * dt)
  return A
}

describe('reaction kinetics', () => {
  it('integrated rate laws agree with step-by-step integration of the rate law', () => {
    for (const [order, k, A0] of [[0, 0.05, 1], [1, 0.3, 2], [2, 0.8, 1.5]] as [Order, number, number][]) {
      for (const t of [1, 2.5, 4]) expect(conc(order, k, A0, t)).toBeCloseTo(euler(order, k, A0, t), 3)
    }
  })
  it('half-life formulas: the concentration really halves', () => {
    for (const [order, k, A0] of [[0, 0.05, 1], [1, 0.3, 2], [2, 0.8, 1.5]] as [Order, number, number][]) {
      expect(conc(order, k, A0, halfLife(order, k, A0))).toBeCloseTo(A0 / 2, 12)
    }
  })
  it('first-order half-life does not depend on the starting concentration; second-order does', () => {
    expect(halfLife(1, 0.2, 1)).toBeCloseTo(halfLife(1, 0.2, 10), 12)
    expect(halfLife(2, 0.2, 2)).toBeCloseTo(halfLife(2, 0.2, 1) / 2, 12)
    expect(halfLife(0, 0.2, 2)).toBeCloseTo(2 * halfLife(0, 0.2, 1), 12)
  })
  it('fitOrder recovers the order and k from noise-free data, for many k and A0', () => {
    const t = [0, 1, 2, 3, 4, 5, 6, 8, 10]
    for (const order of [0, 1, 2] as Order[])
      for (const k of [0.02, 0.1, 0.4])
        for (const A0 of [0.5, 1, 2]) {
          const data = t.map((x) => conc(order, k * (order === 0 ? A0 / 2 : 1), A0, x))
          if (data.some((v) => v <= 1e-9)) continue
          const { best, fits } = fitOrder(t, data)
          expect(best).toBe(order)
          expect(fits[order].r2).toBeCloseTo(1, 9)
          expect(kFromSlope(order, fits[order].slope)).toBeCloseTo(k * (order === 0 ? A0 / 2 : 1), 8)
        }
  })
  it('the other plots are visibly curved (r² well below 1)', () => {
    const t = [0, 1, 2, 3, 4, 5, 6, 8, 10]
    const data = t.map((x) => conc(1, 0.4, 2, x))
    const { fits } = fitOrder(t, data)
    expect(fits[1].r2).toBeCloseTo(1, 9)
    expect(fits[0].r2).toBeLessThan(0.95)
    expect(fits[2].r2).toBeLessThan(0.95)
  })
  it('linear regression on an exact line', () => {
    const f = linearFit([0, 1, 2, 3], [1, 3, 5, 7])
    expect(f.slope).toBeCloseTo(2, 12)
    expect(f.intercept).toBeCloseTo(1, 12)
    expect(f.r2).toBeCloseTo(1, 12)
  })
  it('Arrhenius: higher temperature gives a larger k, and Ea is recovered from two temperatures', () => {
    const Ea = 75_000
    const A = 1e11
    const k1 = arrhenius(A, Ea, 300)
    const k2 = arrhenius(A, Ea, 310)
    expect(k2).toBeGreaterThan(k1)
    expect(k2 / k1).toBeGreaterThan(2) // "rate doubles per 10 °C" rule of thumb for Ea of this size
    expect(activationEnergy(k1, 300, k2, 310)).toBeCloseTo(Ea, 3)
  })
})
