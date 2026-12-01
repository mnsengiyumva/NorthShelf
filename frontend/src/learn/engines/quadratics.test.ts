import { describe, expect, it } from 'vitest'
import { grouping, discriminant, evalQ, factorInts, findFactorPair, fromRoots, fromVertex, realRoots, rootKind, vertex, vertexForm } from './quadratics'

const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

describe('quadratics', () => {
  it('roots satisfy f(r) = 0 on random quadratics', () => {
    const r = rnd(7)
    for (let i = 0; i < 500; i++) {
      const q = { a: (r() * 10 - 5) || 1, b: r() * 20 - 10, c: r() * 20 - 10 }
      for (const x of realRoots(q)) expect(Math.abs(evalQ(q, x))).toBeLessThan(1e-7 * (1 + Math.abs(q.b) + Math.abs(q.c)))
    }
  })
  it('number of roots follows the discriminant', () => {
    expect(rootKind({ a: 1, b: 0, c: -4 })).toBe('two')
    expect(rootKind({ a: 1, b: -4, c: 4 })).toBe('one')
    expect(rootKind({ a: 1, b: 0, c: 4 })).toBe('none')
    expect(realRoots({ a: 1, b: 0, c: 4 })).toEqual([])
    expect(realRoots({ a: 1, b: -4, c: 4 })).toEqual([2])
    expect(discriminant({ a: 2, b: 3, c: -2 })).toBe(25)
  })
  it('vertex is the minimum (a>0) or maximum (a<0) found by scanning', () => {
    const r = rnd(3)
    for (let i = 0; i < 200; i++) {
      const q = { a: (r() > 0.5 ? 1 : -1) * (0.2 + r() * 4), b: r() * 12 - 6, c: r() * 12 - 6 }
      const { h, k } = vertex(q)
      let best = q.a > 0 ? Infinity : -Infinity
      for (let x = h - 10; x <= h + 10; x += 0.01) best = q.a > 0 ? Math.min(best, evalQ(q, x)) : Math.max(best, evalQ(q, x))
      expect(Math.abs(best - k)).toBeLessThan(1e-3)
    }
  })
  it('vertex form expands back to the same function', () => {
    const q = { a: -2, b: 8, c: -3 }
    const v = vertexForm(q)
    for (const x of [-3, 0, 1.5, 4]) expect(v.a * (x - v.h) ** 2 + v.k).toBeCloseTo(evalQ(q, x), 9)
    const back = fromVertex(v.a, v.h, v.k)
    expect(back.b).toBeCloseTo(q.b, 9)
    expect(back.c).toBeCloseTo(q.c, 9)
  })
  it('fromRoots builds a quadratic with those roots', () => {
    const q = fromRoots(3, -1, 5)
    expect(realRoots(q)).toEqual([-1, 5])
    expect(q).toEqual({ a: 3, b: -12, c: -15 })
  })
  it('integer factoring: product/sum pair expands back, and none is reported when it cannot factor', () => {
    expect(findFactorPair(1, 5, 6)).toEqual([2, 3])
    expect(findFactorPair(6, 5, -4)).toEqual([-3, 8])
    expect(findFactorPair(1, 1, 1)).toBeNull()
    for (let a = 1; a <= 6; a++)
      for (let p = -6; p <= 6; p++)
        for (let q = -6; q <= 6; q++) {
          // (x + p)(a x + q) = a x^2 + (q + a p) x + p q
          const b = q + a * p
          const c = p * q
          const f = factorInts(a, b, c)
          expect(f).not.toBeNull()
          const { p: P, q: Q, r: R, s: S } = f!
          expect(P * R).toBe(a)
          expect(P * S + Q * R).toBe(b)
          expect(Q * S).toBe(c)
        }
    // Not factorable over integers even though real roots exist.
    expect(factorInts(1, 1, -1)).toBeNull()
    expect(realRoots({ a: 1, b: 1, c: -1 }).length).toBe(2)
  })
})

describe('factoring by grouping', () => {
  it('splits the middle term and factors for every integer-factorable quadratic', () => {
    let n = 0
    for (let a = 1; a <= 8; a++)
      for (let p = -8; p <= 8; p++)
        for (let q = -8; q <= 8; q++) {
          // (x + p)(a x + q)
          const b = q + a * p
          const c = p * q
          if (c === 0 || b === 0 && false) continue
          const g = grouping(a, b, c)
          expect(g, `a=${a} b=${b} c=${c}`).not.toBeNull()
          const { m, n: nn, g1, p: P, q: Q, k } = g!
          expect(m + nn).toBe(b)
          expect(m * nn).toBe(a * c)
          // (P x + Q)(g1 x + k) expands to a x^2 + b x + c
          expect(P * g1).toBe(a)
          expect(P * k + Q * g1).toBe(b)
          expect(Q * k).toBe(c)
          n++
        }
    expect(n).toBeGreaterThan(500)
    expect(grouping(1, 1, 1)).toBeNull()
  })
})
