import { describe, expect, it } from 'vitest'
import { bestIndicator, buffer, curve, equivalenceVolume, KW, pKa, species, titrationPH, weakAcidApprox, type Titration } from './acidbase'

const strong: Titration = { Ca: 0.1, Va: 0.05, Cb: 0.1, Ka: Infinity }
const acetic: Titration = { Ca: 0.1, Va: 0.05, Cb: 0.1, Ka: 1.8e-5 }

describe('titration', () => {
  it('the solution satisfies charge balance, mass balance, Ka and Kw (independent of the solver)', () => {
    for (const t of [strong, acetic, { ...acetic, Ka: 6.3e-8 }, { ...acetic, Ca: 0.02, Cb: 0.2 }]) {
      const Veq = equivalenceVolume(t)
      for (const f of [0, 0.1, 0.25, 0.5, 0.75, 0.9, 0.99, 1, 1.01, 1.2, 1.5, 2]) {
        const s = species(t, Veq * f)
        expect(s.h + s.Na).toBeCloseTo(s.A + s.oh, 12 - 3) // charge balance
        expect(s.A + s.HA).toBeCloseTo(s.Ct, 12) // mass balance
        expect(s.h * s.oh).toBeCloseTo(KW, 20) // water
        if (t.Ka !== Infinity && s.HA > 1e-12) expect((s.h * s.A) / s.HA / t.Ka).toBeCloseTo(1, 5)
      }
    }
  })
  it('strong acid + strong base: pH = -log C at the start, 7 at equivalence, then rises', () => {
    expect(titrationPH(strong, 0)).toBeCloseTo(1, 3)
    expect(titrationPH(strong, equivalenceVolume(strong))).toBeCloseTo(7, 3)
    expect(titrationPH(strong, equivalenceVolume(strong) * 1.5)).toBeGreaterThan(12)
  })
  it('weak acid: starting pH matches sqrt(Ka C) to within a few percent, equivalence pH is basic', () => {
    expect(titrationPH(acetic, 0)).toBeCloseTo(weakAcidApprox(1.8e-5, 0.1), 1)
    expect(titrationPH(acetic, 0)).toBeCloseTo(2.88, 1)
    const eq = titrationPH(acetic, equivalenceVolume(acetic))
    expect(eq).toBeGreaterThan(8)
    expect(eq).toBeLessThan(9.5)
  })
  it('at half-equivalence pH = pKa (the buffer region)', () => {
    const half = equivalenceVolume(acetic) / 2
    expect(titrationPH(acetic, half)).toBeCloseTo(pKa(1.8e-5), 2)
    expect(buffer(pKa(1.8e-5), 1, 1)).toBeCloseTo(pKa(1.8e-5), 12)
  })
  it('Henderson–Hasselbalch matches the exact pH inside the buffer region', () => {
    const Veq = equivalenceVolume(acetic)
    for (const f of [0.2, 0.4, 0.6, 0.8]) {
      const s = species(acetic, Veq * f)
      expect(titrationPH(acetic, Veq * f)).toBeCloseTo(buffer(pKa(1.8e-5), s.A, s.HA), 1)
    }
  })
  it('pH rises monotonically with base added and has its steepest rise at equivalence', () => {
    for (const t of [strong, acetic]) {
      const pts = curve(t, equivalenceVolume(t) * 2, 400)
      let steepest = 0
      let at = 0
      for (let i = 1; i < pts.length; i++) {
        expect(pts[i].pH).toBeGreaterThanOrEqual(pts[i - 1].pH - 1e-9)
        const d = pts[i].pH - pts[i - 1].pH
        if (d > steepest) {
          steepest = d
          at = pts[i].v
        }
      }
      expect(at).toBeCloseTo(equivalenceVolume(t), 2)
    }
  })
  it('a weak acid has a higher starting pH than a strong acid of the same concentration', () => {
    expect(titrationPH(acetic, 0)).toBeGreaterThan(titrationPH(strong, 0) + 1)
  })
  it('suggests a sensible indicator', () => {
    expect(bestIndicator(7).name).toBe('Bromothymol blue')
    expect(bestIndicator(8.7).name).toBe('Phenolphthalein')
  })
})
