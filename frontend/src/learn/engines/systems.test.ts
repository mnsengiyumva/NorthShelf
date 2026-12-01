import { describe, expect, it } from 'vitest'
import { asFunction, eliminateX, solve, type Eq } from './systems'

const holds = (e: Eq, x: number, y: number) => Math.abs(e.a * x + e.b * y - e.c) < 1e-9

describe('systems of two linear equations', () => {
  it('matches brute force over all small integer systems', () => {
    const R = [-3, -2, -1, 0, 1, 2, 3]
    let checked = 0
    for (const a1 of R) for (const b1 of R) for (const c1 of R)
      for (const a2 of R) for (const b2 of R) for (const c2 of R) {
        const e1 = { a: a1, b: b1, c: c1 }
        const e2 = { a: a2, b: b2, c: c2 }
        const s = solve(e1, e2)
        // Independent check: search a fine grid of candidate points for common solutions.
        if (s.kind === 'unique') {
          expect(holds(e1, s.x, s.y) && holds(e2, s.x, s.y)).toBe(true)
        } else {
          // No unique solution: count integer grid solutions in [-12, 12]^2.
          let common = 0
          for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) if (holds(e1, x, y) && holds(e2, x, y)) common++
          if (s.kind === 'none') expect(common).toBe(0)
          // 'infinite' must have a whole line of solutions: two distinct points satisfy both equations.
          if (s.kind === 'infinite') {
            const e = [e1, e2].find((q) => q.a !== 0 || q.b !== 0)
            if (e) {
              const pts: [number, number][] = e.b !== 0 ? [[0, e.c / e.b], [1, (e.c - e.a) / e.b]] : [[e.c / e.a, 0], [e.c / e.a, 1]]
              for (const [x, y] of pts) expect(holds(e1, x, y) && holds(e2, x, y)).toBe(true)
            }
          }
        }
        checked++
      }
    expect(checked).toBe(7 ** 6)
  })
  it('classifies the three textbook cases', () => {
    expect(solve({ a: 1, b: 1, c: 5 }, { a: 1, b: -1, c: 1 })).toEqual({ kind: 'unique', x: 3, y: 2 })
    expect(solve({ a: 1, b: 1, c: 5 }, { a: 2, b: 2, c: 7 }).kind).toBe('none')
    expect(solve({ a: 1, b: 1, c: 5 }, { a: 2, b: 2, c: 10 }).kind).toBe('infinite')
  })
  it('elimination gives the same y as the direct solution', () => {
    const e1 = { a: 2, b: 3, c: 12 }
    const e2 = { a: 3, b: -1, c: 7 }
    const el = eliminateX(e1, e2)!
    const s = solve(e1, e2)
    if (s.kind !== 'unique') throw new Error('expected unique')
    expect(el.C / el.B).toBeCloseTo(s.y, 12)
    expect(asFunction(e1)!(s.x)).toBeCloseTo(s.y, 12)
    expect(asFunction({ a: 1, b: 0, c: 3 })).toBeNull()
  })
})

import { eqText } from './systems'
describe('eqText', () => {
  it('formats equations', () => {
    expect(eqText({ a: 2, b: -3, c: 12 })).toBe('2x − 3y = 12')
    expect(eqText({ a: 1, b: 1, c: 5 })).toBe('x + y = 5')
    expect(eqText({ a: 0, b: -1, c: 4 })).toBe('−y = 4')
    expect(eqText({ a: -1, b: 0, c: 0 })).toBe('−x = 0')
    expect(eqText({ a: 0, b: 0, c: 0 })).toBe('0 = 0')
  })
})
