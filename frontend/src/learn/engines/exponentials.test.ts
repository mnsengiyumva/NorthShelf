import { describe, expect, it } from 'vitest'
import { compound, continuous, doublingTime, factorFromRate, fitTwoPoints, halfLife, logBase, remaining, timeToReach, value } from './exponentials'

describe('exponential models', () => {
  it('log solves the exponential: value(timeToReach(y)) = y', () => {
    for (const b of [0.5, 0.9, 1.03, 1.5, 2, 10])
      for (const a of [1, 50, 1000])
        for (const y of [0.5, 7, 400, 12345]) {
          const t = timeToReach({ a, b }, y)
          expect(value({ a, b }, t)).toBeCloseTo(y, 6)
        }
  })
  it('doubling time and half-life really double and halve', () => {
    for (const b of [1.01, 1.07, 2, 3]) expect(value({ a: 1, b }, doublingTime(b))).toBeCloseTo(2, 12)
    for (const b of [0.99, 0.9, 0.5]) expect(value({ a: 1, b }, halfLife(b))).toBeCloseTo(0.5, 12)
    expect(doublingTime(2)).toBeCloseTo(1, 12)
    expect(halfLife(0.5)).toBeCloseTo(1, 12)
  })
  it('two-point fit passes through both points', () => {
    const m = fitTwoPoints(2, 36, 5, 972)
    expect(value(m, 2)).toBeCloseTo(36, 9)
    expect(value(m, 5)).toBeCloseTo(972, 9)
    expect(m.b).toBeCloseTo(3, 9)
    expect(m.a).toBeCloseTo(4, 9)
  })
  it('percent rate to factor', () => {
    expect(factorFromRate(5)).toBeCloseTo(1.05, 12)
    expect(factorFromRate(-8)).toBeCloseTo(0.92, 12)
  })
  it('compounding more often approaches continuous compounding from below', () => {
    const P = 1000
    const r = 0.06
    let prev = 0
    for (const n of [1, 2, 4, 12, 365, 100000]) {
      const v = compound(P, r, n, 10)
      expect(v).toBeGreaterThan(prev)
      expect(v).toBeLessThan(continuous(P, r, 10))
      prev = v
    }
    expect(prev).toBeCloseTo(continuous(P, r, 10), 2)
  })
  it('log laws', () => {
    const x = 7.3
    const y = 2.9
    expect(logBase(10, x * y)).toBeCloseTo(logBase(10, x) + logBase(10, y), 12)
    expect(logBase(10, x / y)).toBeCloseTo(logBase(10, x) - logBase(10, y), 12)
    expect(logBase(10, x ** 3)).toBeCloseTo(3 * logBase(10, x), 12)
    expect(logBase(2, 8)).toBeCloseTo(3, 12)
    expect(logBase(3, x)).toBeCloseTo(Math.log(x) / Math.log(3), 12)
  })
  it('half-life decay', () => {
    expect(remaining(80, 5, 15)).toBeCloseTo(10, 12)
    expect(remaining(80, 5, 5)).toBeCloseTo(40, 12)
  })
})
