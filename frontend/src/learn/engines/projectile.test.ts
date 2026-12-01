import { describe, expect, it } from 'vitest'
import { bestAngle, comps, flightTime, impactSpeed, maxHeight, path, position, range, timeToApex } from './projectile'

/** Independent check: tiny time steps of the equations of motion (velocity Verlet). */
function simulate(v: number, angle: number, h0: number, g = 9.8, dt = 1e-5) {
  const a = (angle * Math.PI) / 180
  let x = 0
  let y = h0
  let vx = v * Math.cos(a)
  let vy = v * Math.sin(a)
  let t = 0
  let top = y
  while (true) {
    const ny = y + vy * dt - 0.5 * g * dt * dt
    if (ny < 0) {
      const f = y / (y - ny)
      return { t: t + f * dt, x: x + f * vx * dt, top, vyEnd: vy - g * f * dt, vx }
    }
    y = ny
    x += vx * dt
    vy -= g * dt
    t += dt
    top = Math.max(top, y)
  }
}

describe('projectile motion', () => {
  const cases = [
    [20, 45, 0], [30, 30, 0], [15, 60, 2], [25, 10, 5], [12, 80, 0], [18, -20, 10], [10, 0, 3],
  ]
  it('analytic flight time, range and height agree with a step-by-step simulation', () => {
    for (const [v, ang, h0] of cases) {
      const sim = simulate(v, ang, h0)
      const l = { v, angle: ang, h0 }
      expect(flightTime(l)).toBeCloseTo(sim.t, 3)
      expect(range(l)).toBeCloseTo(sim.x, 2)
      expect(maxHeight(l)).toBeCloseTo(sim.top, 3)
      expect(Math.hypot(sim.vx, sim.vyEnd)).toBeCloseTo(impactSpeed(l), 3)
    }
  })
  it('on level ground, 45° gives the greatest range and complementary angles give equal range', () => {
    expect(bestAngle(20, 0)).toBeCloseTo(45, 1)
    for (const a of [10, 20, 30, 40]) expect(range({ v: 25, angle: a, h0: 0 })).toBeCloseTo(range({ v: 25, angle: 90 - a, h0: 0 }), 9)
    expect(range({ v: 20, angle: 45, h0: 0 })).toBeCloseTo((20 * 20) / 9.8, 9)
  })
  it('launched from a height, the best angle is below 45° and gets smaller as h0 grows', () => {
    const a1 = bestAngle(20, 5)
    const a2 = bestAngle(20, 20)
    expect(a1).toBeLessThan(45)
    expect(a2).toBeLessThan(a1)
  })
  it('independence of x and y: horizontal speed is constant, the vertical part is symmetric about the apex', () => {
    const l = { v: 22, angle: 50, h0: 0 }
    const T = flightTime(l)
    expect(position(l, 0.3).vx).toBe(position(l, T * 0.9).vx)
    const ta = timeToApex(l)
    expect(position(l, ta - 0.4).y).toBeCloseTo(position(l, ta + 0.4).y, 9)
    expect(position(l, ta).vy).toBeCloseTo(0, 9)
    expect(T).toBeCloseTo(2 * ta, 9)
    expect(comps(l).vx ** 2 + comps(l).vy ** 2).toBeCloseTo(22 * 22, 9)
  })
  it('path ends on the ground at the computed range', () => {
    const p = path({ v: 20, angle: 35, h0: 4 })
    expect(p[0].y).toBeCloseTo(4, 9)
    expect(p[p.length - 1].y).toBeCloseTo(0, 6)
    expect(p[p.length - 1].x).toBeCloseTo(range({ v: 20, angle: 35, h0: 4 }), 6)
  })
  it('gravity on the Moon gives a longer range', () => {
    expect(range({ v: 20, angle: 45, h0: 0, g: 1.62 })).toBeGreaterThan(5 * range({ v: 20, angle: 45, h0: 0 }))
  })
})
