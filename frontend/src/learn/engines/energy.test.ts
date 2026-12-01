import { describe, expect, it } from 'vitest'
import { energyAt, G, omega, pathLength, period, springState, stopPoint, TRACKS, type Release, type Track } from './energy'

/** Independent check: integrate Newton's second law along the curve with a small time step. */
function simulate(t: Track, r: Release, xTarget: number, dt = 2e-5) {
  let x = r.xStart
  let s = 0 // arc length travelled
  let u = r.v0 // speed along the path
  const slopeAt = (xx: number) => (t.h(xx + 1e-6) - t.h(xx - 1e-6)) / 2e-6
  for (let i = 0; i < 5e6; i++) {
    const m = slopeAt(x)
    const sinTh = m / Math.sqrt(1 + m * m)
    const accel = -G * sinTh - (u > 0 ? r.friction / r.m : 0)
    u += accel * dt
    const dxds = 1 / Math.sqrt(1 + m * m)
    const ds = u * dt
    x += ds * dxds
    s += ds
    if (x >= xTarget) return { u, s }
    if (u <= 0) return null
  }
  return null
}

describe('energy conservation', () => {
  it('frictionless: KE + PE stays constant and speed matches the simulation', () => {
    const t = TRACKS[0]
    const r: Release = { m: 2, xStart: 1, v0: 0, friction: 0 }
    for (const x of [3, 6, 10, 14]) {
      const e = energyAt(t, r, x)
      expect(e.ke + e.pe + e.loss).toBeCloseTo(e.total, 9)
      const sim = simulate(t, r, x)!
      expect(sim.u).toBeCloseTo(e.v, 2)
    }
    // speed from energy at the bottom: v = sqrt(2 g dh)
    const bottom = energyAt(t, r, 10)
    expect(bottom.v).toBeCloseTo(Math.sqrt(2 * G * (t.h(1) - 0)), 9)
  })
  it('speed does not depend on mass', () => {
    const t = TRACKS[2]
    const a = energyAt(t, { m: 1, xStart: 2, v0: 0, friction: 0 }, 12)
    const b = energyAt(t, { m: 40, xStart: 2, v0: 0, friction: 0 }, 12)
    expect(a.v).toBeCloseTo(b.v, 9)
  })
  it('with friction: lost energy equals friction × path length, and the simulation agrees', () => {
    const t = TRACKS[0]
    const r: Release = { m: 3, xStart: 0.5, v0: 0, friction: 2 }
    const x = 10
    const e = energyAt(t, r, x)
    expect(e.loss).toBeCloseTo(2 * pathLength(t, 0.5, 10), 9)
    expect(e.total - e.pe - e.ke).toBeCloseTo(e.loss, 6)
    const sim = simulate(t, r, x)!
    expect(sim.u).toBeCloseTo(e.v, 1)
    expect(e.v).toBeLessThan(energyAt(t, { ...r, friction: 0 }, x).v)
  })
  it('a block released from rest cannot rise higher than its starting height without friction', () => {
    const t = TRACKS[1]
    const r: Release = { m: 1, xStart: 6, v0: 0, friction: 0 }
    const stop = stopPoint(t, r)
    expect(t.h(stop)).toBeLessThanOrEqual(t.h(6) + 1e-2)
    // the very next sample would need negative kinetic energy
    if (stop < t.x1) expect(energyAt(t, r, stop + (t.x1 - 6) / 400).reachable).toBe(false)
  })
  it('path length is at least the horizontal distance and equals it on flat ground', () => {
    const flat: Track = { id: 'f', label: 'f', h: () => 0, x0: 0, x1: 10 }
    expect(pathLength(flat, 0, 10)).toBeCloseTo(10, 9)
    expect(pathLength(TRACKS[0], 0, 20)).toBeGreaterThan(20)
  })
})

describe('mass on a spring', () => {
  const s = { m: 0.5, k: 20, A: 0.3 }
  it('period T = 2π sqrt(m/k); amplitude does not change it', () => {
    expect(period(s)).toBeCloseTo(2 * Math.PI * Math.sqrt(0.5 / 20), 12)
    expect(period({ ...s, A: 0.05 })).toBeCloseTo(period(s), 12)
    expect(period({ ...s, m: 2 })).toBeCloseTo(2 * period(s), 12) // 4× mass = 2× period
  })
  it('total energy is constant; PE max at the ends, KE max in the middle', () => {
    for (let i = 0; i <= 50; i++) {
      const st = springState(s, (i * period(s)) / 50)
      expect(st.ke + st.pe).toBeCloseTo(st.total, 9)
    }
    expect(springState(s, 0).pe).toBeCloseTo(0.5 * 20 * 0.09, 12)
    expect(springState(s, period(s) / 4).ke).toBeCloseTo(0.5 * 20 * 0.09, 9)
  })
  it('agrees with a step-by-step simulation of F = −kx', () => {
    let x = s.A
    let v = 0
    const dt = 1e-6
    const T = period(s)
    const n = Math.round((0.37 * T) / dt)
    for (let i = 0; i < n; i++) {
      v += (-s.k / s.m) * x * dt
      x += v * dt
    }
    const ex = springState(s, n * dt)
    expect(x).toBeCloseTo(ex.x, 3)
    expect(v).toBeCloseTo(ex.v, 2)
    expect(omega(s)).toBeCloseTo(Math.sqrt(40), 12)
  })
})
