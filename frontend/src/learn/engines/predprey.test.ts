import { describe, expect, it } from 'vitest'
import { conserved, equilibrium, peakTimes, simulate, smallPeriod } from './predprey'

const P = { a: 1, b: 0.1, d: 0.02, g: 0.5 }

describe('predator-prey', () => {
  it('the equilibrium is stationary', () => {
    const e = equilibrium(P)
    expect(e).toEqual({ x: 25, y: 10 })
    const r = simulate(P, e.x, e.y, 20)
    expect(r.y.at(-1)![0]).toBeCloseTo(25, 8)
    expect(r.y.at(-1)![1]).toBeCloseTo(10, 8)
  })
  it('the conserved quantity stays constant along an orbit', () => {
    const r = simulate(P, 40, 8, 60, 20000)
    const V0 = conserved(P, 40, 8)
    for (const i of [2000, 8000, 15000, 20000]) expect(conserved(P, r.y[i][0], r.y[i][1])).toBeCloseTo(V0, 6)
  })
  it('populations stay positive and oscillate', () => {
    const r = simulate(P, 40, 8, 100, 20000)
    expect(Math.min(...r.y.map((s) => s[0]))).toBeGreaterThan(0)
    expect(peakTimes(r.t, r.y.map((s) => s[0])).length).toBeGreaterThan(3)
  })
  it('a small orbit has the linearised period 2 pi / sqrt(a g)', () => {
    const e = equilibrium(P)
    const r = simulate(P, e.x * 1.01, e.y, 80, 40000)
    const pk = peakTimes(r.t, r.y.map((s) => s[0]))
    expect(pk[2] - pk[1]).toBeCloseTo(smallPeriod(P), 1)
  })
  it('the predator peaks after the prey', () => {
    const r = simulate(P, 40, 8, 40, 8000)
    const xs = r.y.map((s) => s[0])
    const ys = r.y.map((s) => s[1])
    const px = peakTimes(r.t, xs)[0]
    const py = peakTimes(r.t, ys)[0]
    expect(py).toBeGreaterThan(px)
  })
  it('the time average of each population over a cycle is its equilibrium value (Volterra)', () => {
    const r = simulate(P, 40, 8, 100, 40000)
    const pk = peakTimes(r.t, r.y.map((s) => s[0]))
    const i0 = r.t.findIndex((t) => t >= pk[1])
    const i1 = r.t.findIndex((t) => t >= pk[2])
    let sx = 0
    let sy = 0
    for (let i = i0; i < i1; i++) {
      sx += r.y[i][0]
      sy += r.y[i][1]
    }
    expect(sx / (i1 - i0)).toBeCloseTo(25, 0)
    expect(sy / (i1 - i0)).toBeCloseTo(10, 0)
  })
})
