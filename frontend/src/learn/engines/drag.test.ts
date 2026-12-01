import { describe, expect, it } from 'vitest'
import { drag, G, terminalLinear, terminalQuadratic, timeToFraction, vLinear, vQuadratic, xLinear, xQuadratic } from './drag'
import { rk4 } from './ode'

describe('motion with drag', () => {
  it('RK4 solves a known ODE accurately (y\' = y)', () => {
    const r = rk4((_t, y) => [y[0]], [1], 0, 1, 100)
    expect(r.y.at(-1)![0]).toBeCloseTo(Math.E, 8)
  })
  it('quadratic-drag closed form matches numerical integration of m dv/dt = mg - k v^2', () => {
    const m = 80
    const k = 0.25
    const vt = terminalQuadratic(m, k)
    const r = rk4((_t, y) => [y[1], G - (k / m) * y[1] * y[1]], [0, 0], 0, 20, 4000)
    for (const i of [500, 1500, 3000, 4000]) {
      const t = r.t[i]
      expect(r.y[i][1]).toBeCloseTo(vQuadratic(vt, t), 6)
      expect(r.y[i][0]).toBeCloseTo(xQuadratic(vt, t), 5)
    }
  })
  it('linear-drag closed form matches numerical integration', () => {
    const m = 2
    const b = 5
    const vt = terminalLinear(m, b)
    const r = rk4((_t, y) => [y[1], G - (b / m) * y[1]], [0, 0], 0, 3, 3000)
    expect(r.y.at(-1)![1]).toBeCloseTo(vLinear(vt, 3), 7)
    expect(r.y.at(-1)![0]).toBeCloseTo(xLinear(vt, 3), 6)
  })
  it('at terminal speed drag balances weight', () => {
    const m = 80
    const k = 0.25
    expect(drag(k, terminalQuadratic(m, k))).toBeCloseTo(m * G, 8)
  })
  it('speed approaches terminal speed, never exceeds it, and starts as free fall', () => {
    const vt = 55
    expect(vQuadratic(vt, 200)).toBeCloseTo(vt, 8)
    expect(vQuadratic(vt, 3)).toBeLessThan(vt)
    expect(vQuadratic(vt, 0.01)).toBeCloseTo(G * 0.01, 6)
  })
  it('timeToFraction inverts the speed formula', () => {
    expect(vQuadratic(55, timeToFraction(55, 0.9)) / 55).toBeCloseTo(0.9, 10)
  })
})
