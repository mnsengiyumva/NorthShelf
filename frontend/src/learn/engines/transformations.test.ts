import { describe, expect, it } from 'vitest'
import { apply, domainText, mapPoint, PARENTS, rangeText, stepsFor, type Tr } from './transformations'

const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

describe('function transformations', () => {
  it('mapped parent points lie on the transformed graph', () => {
    const r = rnd(11)
    for (let i = 0; i < 300; i++) {
      const t: Tr = { a: (r() > 0.5 ? 1 : -1) * (0.25 + r() * 3), b: (r() > 0.5 ? 1 : -1) * (0.25 + r() * 3), h: Math.round(r() * 10 - 5), k: Math.round(r() * 10 - 5) }
      for (const p of PARENTS) {
        const g = apply(p, t)
        for (const pt of p.points) {
          const [x, y] = mapPoint(pt, t)
          expect(g(x)).toBeCloseTo(y, 9)
        }
      }
    }
  })
  it('applying the steps in the stated order reproduces g', () => {
    const t: Tr = { a: -2, b: 0.5, h: 3, k: -1 }
    const sq = PARENTS[0]
    const steps = stepsFor(t)
    expect(steps.map((s) => s.title)).toEqual(['Inside: b', 'Inside: h', 'Outside: a', 'Outside: k'])
    // The last step's transform is the whole transformation.
    expect(steps[steps.length - 1].tr).toEqual(t)
    // Track one point through each step by hand: (2, 4) on x².
    let pt: [number, number] = [2, 4]
    pt = [pt[0] / t.b, pt[1]] // inside b
    pt = [pt[0] + t.h, pt[1]] // inside h
    pt = [pt[0], pt[1] * t.a] // outside a
    pt = [pt[0], pt[1] + t.k] // outside k
    expect(apply(sq, t)(pt[0])).toBeCloseTo(pt[1], 12)
    expect(pt).toEqual(mapPoint([2, 4], t))
  })
  it('range and domain descriptions match sampling', () => {
    const t: Tr = { a: -2, b: 1, h: 1, k: 3 }
    const g = apply(PARENTS[0], t)
    let max = -Infinity
    for (let x = -50; x <= 50; x += 0.01) max = Math.max(max, g(x))
    expect(max).toBeCloseTo(3, 3)
    expect(rangeText(PARENTS[0], t)).toBe('y ≤ 3')
    expect(domainText(PARENTS[2], { a: 1, b: -1, h: 2, k: 0 })).toBe('x ≤ 2')
    const gs = apply(PARENTS[2], { a: 1, b: -1, h: 2, k: 0 })
    expect(Number.isFinite(gs(1))).toBe(true)
    expect(Number.isNaN(gs(3))).toBe(true)
    expect(domainText(PARENTS[4], { a: 1, b: 1, h: -2, k: 1 })).toBe('x ≠ -2')
    expect(rangeText(PARENTS[4], { a: 1, b: 1, h: -2, k: 1 })).toBe('y ≠ 1')
  })
})
