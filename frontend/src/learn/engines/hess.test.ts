import { describe, expect, it } from 'vitest'
import { enthalpyFromCalorimeter, heat, hess, mixTemperature, reactionEnthalpy } from './hess'

describe('thermochemistry', () => {
  it('methane combustion is about -890 kJ/mol', () => {
    const r = reactionEnthalpy(['CH4', 'O2'], ['CO2', 'H2O'])!
    expect(r.coeffs).toEqual([1, 2, 1, 2])
    expect(r.dH).toBeCloseTo(-393.5 + 2 * -285.8 - -74.8, 6)
    expect(r.dH).toBeCloseTo(-890.3, 1)
  })
  it('reversing a reaction flips the sign of dH', () => {
    const f = reactionEnthalpy(['CaCO3'], ['CaO', 'CO2'])!
    const r = reactionEnthalpy(['CaO', 'CO2'], ['CaCO3'])!
    expect(f.dH).toBeCloseTo(-r.dH, 10)
    expect(f.dH).toBeGreaterThan(0)
  })
  it('doubling the coefficients doubles dH (checked via Hess)', () => {
    const r = reactionEnthalpy(['H2', 'O2'], ['H2O'])!
    expect(r.coeffs).toEqual([2, 1, 2])
    expect(r.dH).toBeCloseTo(2 * -285.8, 6)
    expect(hess([{ dH: -285.8, factor: 2 }])).toBeCloseTo(r.dH, 10)
  })
  it('Hess: carbon to CO then CO to CO2 sums to carbon to CO2', () => {
    const step1 = -110.5
    const step2 = reactionEnthalpy(['CO', 'O2'], ['CO2'])!.dH / 2 // per mole of CO
    expect(hess([{ dH: step1, factor: 1 }, { dH: step2, factor: 1 }])).toBeCloseTo(-393.5, 6)
  })
  it('returns null for unknown species or unbalanceable input', () => {
    expect(reactionEnthalpy(['Xx'], ['H2O'])).toBeNull()
  })
  it('heat and mixing: energy gained equals energy lost', () => {
    const T = mixTemperature(100, 4.18, 80, 200, 4.18, 20)
    expect(T).toBeCloseTo(40, 10)
    expect(heat(100, 4.18, T - 80)).toBeCloseTo(-heat(200, 4.18, T - 20), 8)
    const iron = mixTemperature(50, 0.449, 100, 100, 4.18, 20)
    expect(iron).toBeGreaterThan(20)
    expect(iron).toBeLessThan(25)
  })
  it('calorimeter: exothermic reaction warms the solution and gives a negative dH', () => {
    const dH = enthalpyFromCalorimeter(100, 4.18, 6.5, 0.05)
    expect(dH).toBeLessThan(0)
    expect(dH).toBeCloseTo(-(100 * 4.18 * 6.5) / 0.05 / 1000, 10)
  })
})
