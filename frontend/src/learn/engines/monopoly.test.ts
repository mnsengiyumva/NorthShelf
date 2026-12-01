import { describe, expect, it } from 'vitest'
import { competitiveP, competitiveQ, consumerSurplus, deadweightLoss, elasticityAt, lerner, marginalRevenue, monopolyP, monopolyProfit, monopolyQ, perfectDiscriminationProfit, price, profit } from './monopoly'

const M = { a: 100, b: 2, c: 20 }

describe('monopoly', () => {
  it('MR = MC at the monopoly quantity', () => {
    expect(marginalRevenue(M, monopolyQ(M))).toBeCloseTo(M.c, 12)
  })
  it('the monopoly quantity matches brute-force profit maximisation', () => {
    let best = { pr: -Infinity, q: 0 }
    for (let q = 0; q <= 50; q += 0.001) {
      const pr = profit(M, q)
      if (pr > best.pr) best = { pr, q }
    }
    expect(monopolyQ(M)).toBeCloseTo(best.q, 2)
    expect(monopolyProfit(M)).toBeCloseTo(best.pr, 4)
  })
  it('monopoly produces half the competitive quantity at a higher price', () => {
    expect(monopolyQ(M)).toBeCloseTo(competitiveQ(M) / 2, 12)
    expect(monopolyP(M)).toBeGreaterThan(competitiveP(M))
    expect(monopolyP(M)).toBeCloseTo(60, 12)
  })
  it('deadweight loss equals the numerical area between demand and MC from Qm to Qc', () => {
    let area = 0
    const a = monopolyQ(M)
    const b = competitiveQ(M)
    const n = 100000
    const h = (b - a) / n
    for (let i = 0; i < n; i++) {
      const q = a + (i + 0.5) * h
      area += (price(M, q) - M.c) * h
    }
    expect(deadweightLoss(M)).toBeCloseTo(area, 4)
  })
  it('Lerner index equals 1/|elasticity|', () => {
    const e = elasticityAt(M, monopolyQ(M))
    expect(lerner(M)).toBeCloseTo(1 / Math.abs(e), 12)
    expect(Math.abs(e)).toBeGreaterThan(1) // never prices in the inelastic region
  })
  it('perfect discrimination removes the deadweight loss and takes all surplus', () => {
    const total = consumerSurplus(M, competitiveQ(M))
    expect(perfectDiscriminationProfit(M)).toBeCloseTo(total, 10)
    expect(perfectDiscriminationProfit(M)).toBeGreaterThan(monopolyProfit(M))
  })
  it('total surplus under monopoly is 3/4 of the competitive total', () => {
    const comp = 0.5 * competitiveQ(M) * (M.a - M.c)
    const mono = comp - deadweightLoss(M)
    expect(mono / comp).toBeCloseTo(0.75, 12)
  })
})
