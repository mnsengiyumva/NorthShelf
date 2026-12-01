import { describe, expect, it } from 'vitest'
import { capacitorEnergy, charging, currentRC, discharging, heatInResistor, inductorCurrent, tauRC, tauRL, timeToFraction } from './rc'
import { rk4 } from './ode'

describe('RC and RL transients', () => {
  const R = 2000
  const C = 100e-6
  const V0 = 12
  const tau = tauRC(R, C)
  it('time constant', () => expect(tau).toBeCloseTo(0.2, 12))
  it('charging solves RC dVc/dt = (V0 - Vc)/(RC) numerically', () => {
    const r = rk4((_t, y) => [(V0 - y[0]) / tau], [0], 0, 1, 2000)
    expect(r.y.at(-1)![0]).toBeCloseTo(charging(V0, tau, 1), 8)
  })
  it('discharging solves dVc/dt = -Vc/(RC)', () => {
    const r = rk4((_t, y) => [-y[0] / tau], [V0], 0, 0.7, 2000)
    expect(r.y.at(-1)![0]).toBeCloseTo(discharging(V0, tau, 0.7), 8)
  })
  it('after one time constant a charging capacitor is at 63.2%', () => {
    expect(charging(V0, tau, tau) / V0).toBeCloseTo(0.6321, 4)
    expect(discharging(V0, tau, tau) / V0).toBeCloseTo(0.3679, 4)
  })
  it('timeToFraction inverts charging', () => {
    expect(charging(V0, tau, timeToFraction(tau, 0.9)) / V0).toBeCloseTo(0.9, 12)
    expect(timeToFraction(tau, 0.99) / tau).toBeCloseTo(4.605, 3)
  })
  it('half the battery energy ends up in the capacitor, half is lost as heat', () => {
    const Ecap = capacitorEnergy(C, V0)
    const heat = heatInResistor(V0, R, tau, 50 * tau)
    expect(heat).toBeCloseTo(Ecap, 10)
    // battery supplies Q V0 = C V0^2 = 2 Ecap
    expect(C * V0 * V0).toBeCloseTo(Ecap + heat, 10)
  })
  it('heat in the resistor agrees with integrating I^2 R numerically', () => {
    const T = 0.5
    const n = 200000
    const h = T / n
    let sum = 0
    for (let i = 0; i < n; i++) {
      const I = currentRC(V0, R, tau, (i + 0.5) * h)
      sum += I * I * R * h
    }
    expect(sum).toBeCloseTo(heatInResistor(V0, R, tau, T), 6)
  })
  it('RL: current rises to V/R with tau = L/R', () => {
    const L = 0.5
    const Rl = 10
    const t = tauRL(L, Rl)
    expect(t).toBeCloseTo(0.05, 12)
    const r = rk4((_t, y) => [(12 - Rl * y[0]) / L], [0], 0, 0.2, 2000)
    expect(r.y.at(-1)![0]).toBeCloseTo(inductorCurrent(12, Rl, t, 0.2), 8)
  })
})
