import { describe, expect, it } from 'vitest'
import { classify, midpoint, pointLinear, revenue, revenueMaxPrice } from './elasticity'

describe('elasticity', () => {
  it('midpoint elasticity is the same in both directions', () => {
    expect(midpoint(10, 100, 12, 90)).toBeCloseTo(midpoint(12, 90, 10, 100), 12)
  })
  it('midpoint elasticity by hand', () => {
    // price 10 -> 12: +18.18%; quantity 100 -> 90: -10.53%
    expect(midpoint(10, 100, 12, 90)).toBeCloseTo(-0.1053 / 0.1818, 3)
  })
  it('point elasticity matches a tiny numerical change', () => {
    const a = 100
    const b = 2
    const P = 20
    const h = 1e-6
    const Q = (p: number) => a - b * p
    const numeric = ((Q(P + h) - Q(P)) / Q(P)) / (h / P)
    expect(pointLinear(a, b, P)).toBeCloseTo(numeric, 4)
  })
  it('linear demand is elastic above the midpoint of the curve and inelastic below', () => {
    expect(classify(pointLinear(100, 2, 40))).toBe('elastic')
    expect(classify(pointLinear(100, 2, 10))).toBe('inelastic')
    expect(classify(pointLinear(100, 2, 25))).toBe('unit')
  })
  it('revenue is maximised exactly where elasticity is -1', () => {
    const a = 100
    const b = 2
    const P = revenueMaxPrice(a, b)
    expect(P).toBe(25)
    expect(pointLinear(a, b, P)).toBeCloseTo(-1, 12)
    for (const p of [5, 15, 24, 26, 35, 45]) expect(revenue(a, b, p)).toBeLessThan(revenue(a, b, P))
  })
  it('cutting price raises revenue when demand is elastic and lowers it when inelastic', () => {
    expect(revenue(100, 2, 35)).toBeGreaterThan(revenue(100, 2, 40))
    expect(revenue(100, 2, 10)).toBeLessThan(revenue(100, 2, 15))
  })
})
