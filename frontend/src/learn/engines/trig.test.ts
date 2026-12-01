import { describe, expect, it } from 'vitest'
import { evalFn, exactValue, parseExact, quadrant, radianLabel, referenceAngle, signs, solveEquation, solveRight, SPECIAL_ANGLES, toRad, type Fn } from './trig'

describe('trigonometry', () => {
  it('exact values agree with floating point at every special angle', () => {
    for (const d of SPECIAL_ANGLES) {
      for (const fn of ['sin', 'cos', 'tan'] as Fn[]) {
        const ex = exactValue(fn, d)!
        const num = evalFn(fn, d)
        if (ex === 'undefined') expect(Number.isNaN(num)).toBe(true)
        else expect(parseExact(ex)).toBeCloseTo(num, 12)
      }
    }
  })
  it('sign rules (All Students Take Calculus) match the quadrant', () => {
    for (let d = 1; d < 360; d++) {
      if (d % 90 === 0) continue
      const q = quadrant(d)
      const s = signs(d)
      expect([s.sin, s.cos]).toEqual(q === 1 ? [1, 1] : q === 2 ? [1, -1] : q === 3 ? [-1, -1] : [-1, 1])
      const tan = evalFn('tan', d)
      expect(Math.sign(tan)).toBe(s.sin * s.cos)
    }
  })
  it('reference angle is acute and reproduces |sin| and |cos|', () => {
    for (let d = 0; d < 360; d++) {
      const r = referenceAngle(d)
      expect(r).toBeGreaterThanOrEqual(0)
      expect(r).toBeLessThanOrEqual(90)
      expect(Math.abs(Math.sin(toRad(d)))).toBeCloseTo(Math.sin(toRad(r)), 12)
      expect(Math.abs(Math.cos(toRad(d)))).toBeCloseTo(Math.cos(toRad(r)), 12)
    }
  })
  it('equation solutions satisfy the equation and none are missed (scan)', () => {
    for (const fn of ['sin', 'cos', 'tan'] as Fn[]) {
      for (const k of [-1, -0.8, -0.5, 0, 0.3, 0.5, 0.866, 1, 2]) {
        const sols = solveEquation(fn, k)
        for (const s of sols) expect(evalFn(fn, s)).toBeCloseTo(k, 6)
        // Count sign changes of f - k across [0, 360) with 0.001 degree steps (skip tan poles).
        let crossings = 0
        let prev = evalFn(fn, 0) - k
        for (let d = 0.001; d < 360; d += 0.001) {
          const v = evalFn(fn, d) - k
          if (Number.isFinite(prev) && Number.isFinite(v) && Math.abs(v) < 50 && Math.abs(prev) < 50 && prev * v < 0) crossings++
          prev = v
        }
        const touching = fn !== 'tan' && Math.abs(Math.abs(k) - 1) < 1e-9 // tangent solutions touch, not cross
        if (!touching && k !== 0) expect(sols.length).toBe(crossings)
        if (touching) expect(sols.length).toBe(1)
      }
    }
    expect(solveEquation('sin', 0.5)).toEqual([30, 150])
    expect(solveEquation('cos', -0.5)).toEqual([120, 240])
    expect(solveEquation('tan', 1)).toEqual([45, 225])
    expect(solveEquation('sin', 1.5)).toEqual([])
  })
  it('right triangle: Pythagoras and ratios', () => {
    for (const ang of [20, 35, 50, 70]) {
      for (const known of ['hyp', 'opp', 'adj'] as const) {
        const t = solveRight(ang, known, 7)
        expect(t.opp ** 2 + t.adj ** 2).toBeCloseTo(t.hyp ** 2, 9)
        expect(t.opp / t.hyp).toBeCloseTo(Math.sin(toRad(ang)), 12)
        expect(t.opp / t.adj).toBeCloseTo(Math.tan(toRad(ang)), 12)
      }
    }
  })
  it('radian labels', () => {
    expect(radianLabel(30)).toBe('π/6')
    expect(radianLabel(210)).toBe('7π/6')
    expect(radianLabel(90)).toBe('π/2')
    expect(radianLabel(180)).toBe('π')
    expect(radianLabel(360)).toBe('0')
  })
})
