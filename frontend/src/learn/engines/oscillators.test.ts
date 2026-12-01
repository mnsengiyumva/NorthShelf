import { describe, expect, it } from 'vitest'
import { dampedOmega, dampingRatio, decayTime, energy, naturalOmega, period, position, qFactor, regime } from './oscillators'
import { rk4 } from './ode'

const sim = (w0: number, zeta: number, x0: number, v0: number, T: number) => rk4((_t, y) => [y[1], -2 * zeta * w0 * y[1] - w0 * w0 * y[0]], [x0, v0], 0, T, 6000)

describe('oscillators', () => {
  for (const [name, zeta] of [['undamped', 0], ['underdamped', 0.2], ['critically damped', 1], ['overdamped', 2.5]] as const) {
    it(`closed form matches numerical integration: ${name}`, () => {
      const w0 = 3
      const r = sim(w0, zeta, 1, 0.5, 8)
      for (const i of [600, 2000, 4000, 6000]) expect(position(w0, zeta, 1, 0.5, r.t[i])).toBeCloseTo(r.y[i][0], 6)
    })
  }
  it('starts at the initial conditions', () => {
    expect(position(2, 0.3, 0.7, 0, 0)).toBeCloseTo(0.7, 12)
  })
  it('undamped oscillator conserves energy, damped loses it', () => {
    expect(energy(3, 0, 1, 0, 0)).toBeCloseTo(energy(3, 0, 1, 0, 7.3), 6)
    expect(energy(3, 0.2, 1, 0, 5)).toBeLessThan(energy(3, 0.2, 1, 0, 1))
  })
  it('regime classification and frequencies', () => {
    expect(regime(0.3)).toBe('underdamped')
    expect(regime(1)).toBe('critically damped')
    expect(regime(3)).toBe('overdamped')
    expect(naturalOmega(100, 4)).toBe(5)
    expect(dampingRatio(8, 100, 4)).toBeCloseTo(8 / (2 * 20), 12)
    expect(dampedOmega(5, 0.6)).toBeCloseTo(4, 12)
    expect(period(5, 0.6)).toBeCloseTo((2 * Math.PI) / 4, 12)
    expect(qFactor(0.05)).toBeCloseTo(10, 12)
  })
  it('critical damping returns to rest fastest without overshoot', () => {
    const w0 = 3
    const crossed = (z: number) => {
      const r = sim(w0, z, 1, 0, 6)
      return r.y.some((p) => p[0] < -1e-6)
    }
    expect(crossed(1)).toBe(false)
    expect(crossed(3)).toBe(false)
    expect(crossed(0.3)).toBe(true)
    const at = (z: number) => Math.abs(position(w0, z, 1, 0, 3))
    expect(at(1)).toBeLessThan(at(3))
    expect(at(1)).toBeLessThan(at(0.1))
  })
  it('the underdamped envelope decays by 1/e in the decay time', () => {
    const w0 = 4
    const z = 0.1
    const tau = decayTime(w0, z)
    expect(Math.exp(-z * w0 * tau)).toBeCloseTo(Math.exp(-1), 12)
  })
})
