import { describe, expect, it } from 'vitest'
import { equilibrium, excessSupply, priceControl, qDemanded, qSupplied, surplus, demandPrice, supplyPrice } from './market'

const M = { a: 100, b: 2, c: 10, d: 1 } // Qd = 100 - 2P, Qs = 10 + P

function integrate(f: (x: number) => number, a: number, b: number, n = 20000) {
  const h = (b - a) / n
  let s = 0
  for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h) * h
  return s
}

describe('supply and demand', () => {
  it('equilibrium clears the market', () => {
    const e = equilibrium(M)
    expect(e.P).toBe(30)
    expect(e.Q).toBe(40)
    expect(qDemanded(M, e.P)).toBe(qSupplied(M, e.P))
    expect(excessSupply(M, e.P)).toBe(0)
  })
  it('a price above equilibrium gives a surplus, below gives a shortage', () => {
    expect(excessSupply(M, 40)).toBeGreaterThan(0)
    expect(excessSupply(M, 20)).toBeLessThan(0)
  })
  it('surplus areas match numerical integration', () => {
    const e = equilibrium(M)
    const s = surplus(M)
    const cs = integrate((q) => demandPrice(M, q) - e.P, 0, e.Q)
    const ps = integrate((q) => e.P - supplyPrice(M, q), 0, e.Q)
    expect(s.consumer).toBeCloseTo(cs, 4)
    expect(s.producer).toBeCloseTo(ps, 4)
    expect(s.consumer).toBeCloseTo(0.5 * 40 * (50 - 30), 8) // triangle
    expect(s.producer).toBeCloseTo(0.5 * 40 * (30 + 10), 8)
  })
  it('an increase in demand raises both price and quantity', () => {
    const e0 = equilibrium(M)
    const e1 = equilibrium({ ...M, a: 130 })
    expect(e1.P).toBeGreaterThan(e0.P)
    expect(e1.Q).toBeGreaterThan(e0.Q)
  })
  it('an increase in supply lowers price and raises quantity', () => {
    const e0 = equilibrium(M)
    const e1 = equilibrium({ ...M, c: 40 })
    expect(e1.P).toBeLessThan(e0.P)
    expect(e1.Q).toBeGreaterThan(e0.Q)
  })
  it('a binding price ceiling creates a shortage and reduces quantity traded', () => {
    const r = priceControl(M, 'ceiling', 20)
    expect(r.binding).toBe(true)
    expect(r.shortage).toBeCloseTo(qDemanded(M, 20) - qSupplied(M, 20), 10)
    expect(r.Q).toBe(30)
    expect(r.Q).toBeLessThan(equilibrium(M).Q)
  })
  it('a non-binding ceiling or floor changes nothing; a binding floor creates a surplus', () => {
    expect(priceControl(M, 'ceiling', 35).binding).toBe(false)
    expect(priceControl(M, 'floor', 25).binding).toBe(false)
    const f = priceControl(M, 'floor', 40)
    expect(f.binding).toBe(true)
    expect(f.surplusGoods).toBe(50 - 20)
  })
  it('inverse curves invert the quantity functions', () => {
    expect(qDemanded(M, demandPrice(M, 24))).toBeCloseTo(24, 10)
    expect(qSupplied(M, supplyPrice(M, 24))).toBeCloseTo(24, 10)
  })
})
