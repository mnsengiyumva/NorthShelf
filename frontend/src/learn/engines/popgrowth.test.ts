import { describe, expect, it } from 'vitest'
import { discreteLogistic, doublingTime, exponential, logistic, logisticRate, maxGrowthPopulation, timeToReach } from './popgrowth'

function rk4(N0: number, r: number, K: number, T: number, n = 20000) {
  const f = (N: number) => logisticRate(N, r, K)
  const h = T / n
  let N = N0
  for (let i = 0; i < n; i++) {
    const k1 = f(N)
    const k2 = f(N + (h * k1) / 2)
    const k3 = f(N + (h * k2) / 2)
    const k4 = f(N + h * k3)
    N += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6
  }
  return N
}

describe('population growth', () => {
  it('doubling time doubles the population', () => {
    const r = 0.07
    expect(exponential(100, r, doublingTime(r))).toBeCloseTo(200, 8)
  })
  it('logistic formula matches numerical integration of dN/dt = rN(1 - N/K)', () => {
    for (const [N0, r, K, T] of [[10, 0.5, 1000, 20], [900, 0.3, 500, 15], [1, 1.2, 80, 8]]) {
      expect(logistic(N0, r, K, T)).toBeCloseTo(rk4(N0, r, K, T), 5)
    }
  })
  it('logistic starts at N0 and approaches K', () => {
    expect(logistic(50, 0.4, 1000, 0)).toBeCloseTo(50, 10)
    expect(logistic(50, 0.4, 1000, 100)).toBeCloseTo(1000, 6)
  })
  it('growth is fastest at K/2', () => {
    const K = 800
    const best = maxGrowthPopulation(K)
    for (const N of [100, 300, 399, 401, 600, 700]) expect(logisticRate(N, 0.5, K)).toBeLessThan(logisticRate(best, 0.5, K))
  })
  it('early logistic growth is nearly exponential', () => {
    expect(logistic(1, 0.5, 1e9, 5) / exponential(1, 0.5, 5)).toBeCloseTo(1, 6)
  })
  it('timeToReach inverts logistic', () => {
    const t = timeToReach(10, 0.5, 1000, 500)
    expect(logistic(10, 0.5, 1000, t)).toBeCloseTo(500, 6)
  })
  it('discrete logistic: stable, oscillating and chaotic regimes', () => {
    expect(discreteLogistic(0.2, 2.5, 200).at(-1)).toBeCloseTo(0.6, 6) // fixed point 1 - 1/r
    const osc = discreteLogistic(0.2, 3.2, 400).slice(-4)
    expect(Math.abs(osc[0] - osc[2])).toBeLessThan(1e-6)
    expect(Math.abs(osc[0] - osc[1])).toBeGreaterThan(0.1)
    const a = discreteLogistic(0.2, 3.9, 60).at(-1)!
    const b = discreteLogistic(0.2000001, 3.9, 60).at(-1)!
    expect(Math.abs(a - b)).toBeGreaterThan(0.01)
  })
})
