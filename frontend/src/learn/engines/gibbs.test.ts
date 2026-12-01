import { describe, expect, it } from 'vitest'
import { classify, crossover, dGfromK, equilibriumConstant, gibbs, R, vantHoff } from './gibbs'

describe('Gibbs free energy', () => {
  it('dG changes sign at the crossover temperature', () => {
    const dH = 178 // CaCO3 -> CaO + CO2, kJ/mol
    const dS = 161 // J/(mol K)
    const Tc = crossover(dH, dS)!
    expect(Tc).toBeCloseTo(1105.6, 0)
    expect(gibbs(dH, dS, Tc)).toBeCloseTo(0, 10)
    expect(gibbs(dH, dS, Tc - 100)).toBeGreaterThan(0)
    expect(gibbs(dH, dS, Tc + 100)).toBeLessThan(0)
  })
  it('K and dG are inverse of each other', () => {
    for (const dG of [-40, -5, 0, 12, 30]) expect(dGfromK(equilibriumConstant(dG, 298.15), 298.15)).toBeCloseTo(dG, 8)
    expect(equilibriumConstant(0, 300)).toBe(1)
  })
  it('a dG of -5.7 kJ/mol at 298 K is K of about 10', () => {
    expect(equilibriumConstant(-5.708, 298.15)).toBeCloseTo(10, 1)
  })
  it('van t Hoff slope of ln K against 1/T is -dH/R, checked numerically', () => {
    const dH = -92
    const T1 = 400
    const T2 = 500
    const K1 = 3
    const K2 = vantHoff(K1, T1, T2, dH)
    const slope = (Math.log(K2) - Math.log(K1)) / (1 / T2 - 1 / T1)
    expect(slope).toBeCloseTo(-dH / R, 6)
    expect(K2).toBeLessThan(K1) // exothermic: K falls on heating
  })
  it('van t Hoff agrees with computing K from dG at each temperature', () => {
    const dH = 50
    const dS = 130
    const K = (T: number) => equilibriumConstant(gibbs(dH, dS, T), T)
    expect(vantHoff(K(300), 300, 450, dH)).toBeCloseTo(K(450), 8)
  })
  it('four sign cases', () => {
    expect(classify(-10, 5)).toBe('always spontaneous')
    expect(classify(10, -5)).toBe('never spontaneous')
    expect(classify(10, 5)).toBe('spontaneous at high T')
    expect(classify(-10, -5)).toBe('spontaneous at low T')
  })
  it('no crossover when dS = 0', () => expect(crossover(10, 0)).toBeNull())
})
