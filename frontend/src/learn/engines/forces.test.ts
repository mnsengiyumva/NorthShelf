import { describe, expect, it } from 'vitest'
import { analyse, criticalAngle, groundVectors, type Incline } from './forces'

const base: Incline = { m: 5, angle: 30, muS: 0.5, muK: 0.4, applied: 0 }
const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

describe('forces on an incline', () => {
  it('weight components: mg sin and mg cos, and they recombine to mg', () => {
    const r = analyse(base)
    expect(r.alongSlope).toBeCloseTo(5 * 9.8 * 0.5, 9)
    expect(r.intoSlope).toBeCloseTo(5 * 9.8 * Math.cos(Math.PI / 6), 9)
    expect(Math.hypot(r.alongSlope, r.intoSlope)).toBeCloseTo(r.weight, 9)
    expect(r.normal).toBeCloseTo(r.intoSlope, 9)
  })
  it('stays at rest below the critical angle tan(theta) = muS, slides above it', () => {
    const crit = criticalAngle(0.5)
    expect(analyse({ ...base, angle: crit - 0.5 }).state).toBe('rest')
    expect(analyse({ ...base, angle: crit + 0.5 }).state).toBe('down')
    expect(Math.tan((crit * Math.PI) / 180)).toBeCloseTo(0.5, 12)
  })
  it('sliding down with no applied force: a = g (sin - muK cos), pointing down the slope', () => {
    const r = analyse({ ...base, angle: 40 })
    const th = (40 * Math.PI) / 180
    expect(r.state).toBe('down')
    expect(r.a).toBeCloseTo(-9.8 * (Math.sin(th) - 0.4 * Math.cos(th)), 9)
    expect(r.friction).toBeGreaterThan(0) // friction acts up the slope
  })
  it('at rest the four forces sum to zero in ordinary x and y (random inputs)', () => {
    const r = rnd(9)
    let restCases = 0
    for (let i = 0; i < 2000; i++) {
      const p: Incline = { m: 0.5 + r() * 20, angle: r() * 80, muS: 0.1 + r() * 1.2, muK: 0, applied: (r() - 0.5) * 80 }
      p.muK = p.muS * (0.5 + r() * 0.5)
      const res = analyse(p)
      if (res.state !== 'rest') continue
      restCases++
      const v = groundVectors(p)
      const sx = v.weight.x + v.normal.x + v.friction.x + v.applied.x
      const sy = v.weight.y + v.normal.y + v.friction.y + v.applied.y
      expect(Math.abs(sx)).toBeLessThan(1e-9)
      expect(Math.abs(sy)).toBeLessThan(1e-9)
      expect(Math.abs(res.friction)).toBeLessThanOrEqual(res.frictionMax + 1e-12)
    }
    expect(restCases).toBeGreaterThan(200)
  })
  it('moving cases: net force = applied + weight component + kinetic friction opposing the motion', () => {
    const r = analyse({ ...base, angle: 20, applied: 60 })
    expect(r.state).toBe('up')
    expect(r.friction).toBeLessThan(0)
    expect(r.net).toBeCloseTo(60 - r.alongSlope - 0.4 * r.normal, 9)
    expect(r.a).toBeCloseTo(r.net / 5, 12)
  })
  it('mass does not change the acceleration of a block sliding freely', () => {
    const a1 = analyse({ ...base, m: 1, angle: 45 }).a
    const a2 = analyse({ ...base, m: 50, angle: 45 }).a
    expect(a1).toBeCloseTo(a2, 12)
  })
  it('frictionless horizontal surface with a push: a = F/m', () => {
    const r = analyse({ m: 4, angle: 0, muS: 0, muK: 0, applied: 12 })
    expect(r.a).toBeCloseTo(3, 12)
  })
})
