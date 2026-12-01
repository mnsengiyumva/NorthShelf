import { describe, expect, it } from 'vitest'
import { cellE0, deltaG, electronsTransferred, F, kFromE0, massPlated, nernst, quotient, R } from './nernst'

describe('electrochemistry', () => {
  it('Daniell cell: zinc and copper give 1.10 V', () => {
    expect(cellE0('Cu', 'Zn')).toBeCloseTo(1.1, 12)
    expect(electronsTransferred('Cu', 'Zn')).toBe(2)
  })
  it('electrons transferred is the least common multiple', () => {
    expect(electronsTransferred('Ag', 'Zn')).toBe(2)
    expect(electronsTransferred('Cu', 'Al')).toBe(6)
  })
  it('E equals E0 when Q = 1 and zero at equilibrium (Q = K)', () => {
    expect(nernst(1.1, 2, 1)).toBeCloseTo(1.1, 12)
    const K = kFromE0(1.1, 2)
    expect(nernst(1.1, 2, K)).toBeCloseTo(0, 10)
  })
  it('at 25 C the slope is 0.0592/n volts per decade', () => {
    const d = nernst(1.1, 2, 1) - nernst(1.1, 2, 10)
    expect(d).toBeCloseTo(0.05916 / 2, 4)
  })
  it('thermodynamic consistency: dG0 = -nFE0 = -RT ln K', () => {
    const n = 2
    const E0cell = 1.1
    const dG = deltaG(n, E0cell)
    expect(dG).toBeCloseTo(-212.27, 1)
    expect(dG).toBeCloseTo((-R * 298.15 * Math.log(kFromE0(E0cell, n))) / 1000, 6)
  })
  it('K for the Daniell cell is about 1.5e37', () => {
    expect(Math.log10(kFromE0(1.1, 2))).toBeCloseTo(37.2, 1)
  })
  it('a concentration cell (same metal both sides) has E0 = 0 and a potential from Q only', () => {
    const E = nernst(0, 2, quotient(0.01, 1))
    expect(E).toBeGreaterThan(0)
    expect(E).toBeCloseTo((-(R * 298.15) / (2 * F)) * Math.log(0.01), 12)
  })
  it('electroplating: 1 A for 1 hour plates 1.185 g of copper', () => {
    expect(massPlated(1, 3600, 63.55, 2)).toBeCloseTo(1.186, 2)
  })
})
