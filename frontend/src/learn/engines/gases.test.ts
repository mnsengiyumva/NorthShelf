import { describe, expect, it } from 'vitest'
import { boyleP2, charlesV2, combinedV2, gayLussacP2, molarVolume, moles, partialPressures, pressure, R, STP, temperature, toCelsius, toKelvin, volume } from './gases'

describe('gas laws', () => {
  it('round trips: any three of P, V, n, T give the fourth', () => {
    for (const n of [0.1, 1, 2.5])
      for (const V of [1, 10, 50])
        for (const T of [200, 300, 450]) {
          const P = pressure(n, V, T)
          expect(volume(n, P, T)).toBeCloseTo(V, 9)
          expect(temperature(n, P, V)).toBeCloseTo(T, 9)
          expect(moles(P, V, T)).toBeCloseTo(n, 9)
        }
  })
  it('one mole at STP occupies 22.414 L', () => {
    expect(molarVolume(STP.P, STP.T)).toBeCloseTo(22.414, 2)
    expect(R).toBeCloseTo(8.314, 3)
  })
  it('Boyle, Charles and Gay-Lussac follow from the ideal gas law', () => {
    const n = 1.3
    const [P1, V1, T1] = [150, 8, 310]
    // Boyle: constant T
    const V2 = 20
    expect(boyleP2(P1, V1, V2)).toBeCloseTo(pressure(n, V2, T1) * (P1 / pressure(n, V1, T1)), 9)
    // Charles: constant P
    const T2 = 400
    expect(charlesV2(V1, T1, T2)).toBeCloseTo(volume(n, P1, T2) * (V1 / volume(n, P1, T1)), 9)
    // Gay-Lussac: constant V
    expect(gayLussacP2(P1, T1, T2)).toBeCloseTo(pressure(n, V1, T2) * (P1 / pressure(n, V1, T1)), 9)
  })
  it('combined gas law agrees with computing n and recomputing V', () => {
    const n = moles(120, 5, 300)
    const V2 = combinedV2(120, 5, 300, 200, 360)
    expect(volume(n, 200, 360)).toBeCloseTo(V2, 9)
  })
  it('Dalton: partial pressures add up to the total and are proportional to moles', () => {
    const p = partialPressures([2, 3, 5], 100)
    expect(p.reduce((a, b) => a + b, 0)).toBeCloseTo(100, 9)
    expect(p).toEqual([20, 30, 50])
    // each partial pressure is the pressure that gas would exert alone in the same volume
    const V = 10
    const T = 300
    const nTot = moles(100, V, T)
    expect(pressure(nTot * 0.2, V, T)).toBeCloseTo(p[0], 9)
  })
  it('kelvin conversions and the cold-tire example', () => {
    expect(toKelvin(0)).toBe(273.15)
    expect(toCelsius(373.15)).toBeCloseTo(100, 12)
    // doubling Celsius does NOT double pressure; doubling kelvin does
    expect(gayLussacP2(200, toKelvin(20), toKelvin(40))).toBeCloseTo(213.65, 1)
    expect(gayLussacP2(200, 300, 600)).toBeCloseTo(400, 9)
  })
})
