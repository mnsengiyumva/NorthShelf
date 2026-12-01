import { describe, expect, it } from 'vitest'
import { analyse, evalRational, sidesAt } from './rational'

describe('rational functions', () => {
  it('finds a hole and a vertical asymptote: (x-1)(x-2)/((x-1)(x+3))', () => {
    const r = { a: 1, zeros: [1, 2], poles: [1, -3] }
    const an = analyse(r)
    expect(an.holes).toHaveLength(1)
    expect(an.holes[0].x).toBe(1)
    expect(an.holes[0].y).toBeCloseTo(-0.25, 9) // (1-2)/(1+3)
    expect(an.verticalAsymptotes).toEqual([-3])
    expect(an.zeros).toEqual([2])
    expect(an.horizontal).toBe(1)
  })
  it('hole value equals the limit approached numerically', () => {
    const r = { a: 2, zeros: [4, -1], poles: [4, 2] }
    const h = analyse(r).holes[0]
    expect(evalRational(r, 4 + 1e-7)).toBeCloseTo(h.y, 5)
    expect(evalRational(r, 4 - 1e-7)).toBeCloseTo(h.y, 5)
  })
  it('degree comparison gives the horizontal asymptote', () => {
    expect(analyse({ a: 3, zeros: [1], poles: [2, 5] }).horizontal).toBe(0)
    expect(analyse({ a: 3, zeros: [1, 2], poles: [4, 5] }).horizontal).toBe(3)
    expect(analyse({ a: 3, zeros: [1, 2, 3], poles: [4, 5] }).horizontal).toBeNull()
  })
  it('oblique asymptote matches long division numerically', () => {
    const r = { a: 2, zeros: [1, 3, -2], poles: [4, -1] }
    const ob = analyse(r).oblique!
    for (const x of [1e5, -1e5, 1e6]) {
      const lineY = ob.slope * x + ob.intercept
      expect(Math.abs(evalRational(r, x) - lineY) / Math.abs(x)).toBeLessThan(1e-4)
      expect(Math.abs(evalRational(r, x) - lineY)).toBeLessThan(50)
    }
  })
  it('end behaviour approaches the horizontal asymptote', () => {
    const r = { a: 3, zeros: [1, 2], poles: [4, 5] }
    expect(evalRational(r, 1e7)).toBeCloseTo(3, 4)
    expect(evalRational(r, -1e7)).toBeCloseTo(3, 4)
  })
  it('signs flip across an odd-multiplicity pole and not across an even one', () => {
    expect(sidesAt({ a: 1, zeros: [], poles: [2] }, 2)).toEqual({ left: -1, right: 1 })
    expect(sidesAt({ a: 1, zeros: [], poles: [2, 2] }, 2)).toEqual({ left: 1, right: 1 })
  })
  it('y-intercept is evaluated at 0 and absent when 0 is a pole or hole', () => {
    expect(analyse({ a: 1, zeros: [1], poles: [2] }).yIntercept).toBeCloseTo(0.5, 9)
    expect(analyse({ a: 1, zeros: [1], poles: [0] }).yIntercept).toBeNull()
    expect(analyse({ a: 1, zeros: [0], poles: [0, 3] }).yIntercept).toBeNull()
  })
})
