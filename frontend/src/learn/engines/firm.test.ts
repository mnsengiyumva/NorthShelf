import { describe, expect, it } from 'vitest'
import { atc, avc, decision, mc, minAtc, minAtcQuantity, minAvc, minAvcQuantity, profit, profitMaxQuantity, tc, vc } from './firm'

const K = { F: 50, a: 20, b: 6, c: 1 } // VC = 20q - 6q^2 + q^3

describe('firm costs', () => {
  it('marginal cost is the derivative of total cost', () => {
    for (const q of [1, 2.5, 4, 7]) {
      const h = 1e-6
      expect(mc(K, q)).toBeCloseTo((tc(K, q + h) - tc(K, q - h)) / (2 * h), 5)
    }
  })
  it('MC crosses AVC and ATC at their minimum points', () => {
    const q1 = minAvcQuantity(K)
    expect(mc(K, q1)).toBeCloseTo(avc(K, q1), 10)
    const q2 = minAtcQuantity(K)
    expect(mc(K, q2)).toBeCloseTo(atc(K, q2), 8)
    // and these really are minima: compare with a grid search
    let best = Infinity
    for (let q = 0.01; q < 20; q += 0.001) best = Math.min(best, atc(K, q))
    expect(minAtc(K)).toBeCloseTo(best, 3)
    let bestV = Infinity
    for (let q = 0.01; q < 20; q += 0.001) bestV = Math.min(bestV, avc(K, q))
    expect(minAvc(K)).toBeCloseTo(bestV, 4)
  })
  it('minimum ATC is at a larger output than minimum AVC', () => {
    expect(minAtcQuantity(K)).toBeGreaterThan(minAvcQuantity(K))
  })
  it('P = MC gives the same quantity as a brute-force profit search', () => {
    for (const P of [14, 20, 30, 45, 60]) {
      let bestQ = 0
      let bestPr = -K.F // shutting down loses the fixed cost
      for (let q = 0; q <= 30; q += 0.0005) {
        const pr = profit(K, P, q)
        if (pr > bestPr) {
          bestPr = pr
          bestQ = q
        }
      }
      const q = profitMaxQuantity(K, P)
      expect(q).toBeCloseTo(bestQ, 2)
    }
  })
  it('shuts down when price is below minimum AVC and produces otherwise', () => {
    const pMin = minAvc(K)
    expect(decision(K, pMin - 0.5).action).toBe('shut down')
    expect(decision(K, pMin - 0.5).profit).toBe(-K.F)
    expect(decision(K, pMin + 0.5).q).toBeGreaterThan(0)
  })
  it('between min AVC and min ATC the firm produces at a loss smaller than F', () => {
    const P = (minAvc(K) + minAtc(K)) / 2
    const d = decision(K, P)
    expect(d.action).toBe('produce, minimise loss')
    expect(d.profit).toBeLessThan(0)
    expect(d.profit).toBeGreaterThan(-K.F)
  })
  it('above min ATC the firm makes a profit', () => {
    expect(decision(K, minAtc(K) + 2).profit).toBeGreaterThan(0)
    expect(decision(K, minAtc(K) + 2).action).toBe('produce, profit')
  })
  it('vc(0) = 0 and tc(0) = F', () => {
    expect(vc(K, 0)).toBe(0)
    expect(tc(K, 0)).toBe(K.F)
  })
})
