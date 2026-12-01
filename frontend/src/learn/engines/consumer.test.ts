import { describe, expect, it } from 'vitest'
import { bundleCost, expenditure, hicksian, indifferenceY, mrs, optimum, slutsky, utility } from './consumer'

const P = { a: 0.4 }
const B = { Px: 2, Py: 5, I: 100 }

describe('consumer choice', () => {
  it('the optimum matches a brute-force search along the budget line', () => {
    let best = { u: -1, x: 0 }
    const N = 200000
    for (let i = 1; i < N; i++) {
      const x = (B.I / B.Px) * (i / N)
      const y = (B.I - B.Px * x) / B.Py
      const u = utility(P, x, y)
      if (u > best.u) best = { u, x }
    }
    const o = optimum(P, B)
    expect(o.x).toBeCloseTo(best.x, 2)
    expect(utility(P, o.x, o.y)).toBeCloseTo(best.u, 5)
  })
  it('spends the whole budget, with expenditure shares a and 1 - a', () => {
    const o = optimum(P, B)
    expect(bundleCost(B, o.x, o.y)).toBeCloseTo(100, 10)
    expect((B.Px * o.x) / B.I).toBeCloseTo(0.4, 12)
  })
  it('MRS equals the price ratio at the optimum (tangency)', () => {
    const o = optimum(P, B)
    expect(mrs(P, o.x, o.y)).toBeCloseTo(B.Px / B.Py, 10)
  })
  it('the indifference curve through the optimum passes through it', () => {
    const o = optimum(P, B)
    const u = utility(P, o.x, o.y)
    expect(indifferenceY(P, u, o.x)).toBeCloseTo(o.y, 8)
  })
  it('expenditure function: the compensated bundle reaches the target utility at that cost', () => {
    const u = 20
    const h = hicksian(P, 3, 5, u)
    expect(utility(P, h.x, h.y)).toBeCloseTo(u, 8)
    expect(3 * h.x + 5 * h.y).toBeCloseTo(expenditure(P, 3, 5, u), 8)
  })
  it('Slutsky: substitution and income effects add to the total, and a price rise cuts demand for a normal good', () => {
    const s = slutsky(P, B, 4)
    expect(s.substitution + s.income).toBeCloseTo(s.total, 10)
    expect(s.substitution).toBeLessThan(0)
    expect(s.income).toBeLessThan(0)
    expect(s.end).toBeCloseTo(optimum(P, { ...B, Px: 4 }).x, 10)
  })
  it('doubling income and both prices changes nothing', () => {
    const o1 = optimum(P, B)
    const o2 = optimum(P, { Px: 4, Py: 10, I: 200 })
    expect(o2.x).toBeCloseTo(o1.x, 12)
  })
})
