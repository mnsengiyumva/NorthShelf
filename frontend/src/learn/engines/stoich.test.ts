import { describe, expect, it } from 'vitest'
import { balance, EXAMPLES, limitingReagent, molarMass, parseFormula, percentYield, theoreticalYield } from './stoich'

describe('formulas and molar mass', () => {
  it('parses brackets and subscripts', () => {
    expect(parseFormula('H2O')).toEqual({ H: 2, O: 1 })
    expect(parseFormula('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 })
    expect(parseFormula('Al2(SO4)3')).toEqual({ Al: 2, S: 3, O: 12 })
    expect(parseFormula('Mg(NO3)2')).toEqual({ Mg: 1, N: 2, O: 6 })
    expect(parseFormula('C6H12O6')).toEqual({ C: 6, H: 12, O: 6 })
    expect(() => parseFormula('Xy2')).toThrow()
    expect(() => parseFormula('Ca(OH')).toThrow()
    expect(() => parseFormula('')).toThrow()
  })
  it('molar masses match the textbook values', () => {
    expect(molarMass('H2O')).toBeCloseTo(18.015, 2)
    expect(molarMass('CO2')).toBeCloseTo(44.009, 2)
    expect(molarMass('C6H12O6')).toBeCloseTo(180.156, 1)
    expect(molarMass('NaCl')).toBeCloseTo(58.44, 2)
    expect(molarMass('Ca(OH)2')).toBeCloseTo(74.092, 2)
  })
})

describe('balancing', () => {
  const known: Record<string, number[]> = {
    'Methane combustion': [1, 2, 1, 2],
    'Propane combustion': [1, 5, 3, 4],
    'Making ammonia (Haber)': [1, 3, 2],
    'Rusting of iron': [4, 3, 2],
    'Neutralization': [1, 2, 1, 2],
    'Glucose combustion': [1, 6, 6, 6],
    'Aluminum sulfate': [2, 3, 1, 3],
  }
  it('matches the known balanced equations', () => {
    for (const ex of EXAMPLES) expect(balance(ex.reactants, ex.products), ex.name).toEqual(known[ex.name])
  })
  it('every element is conserved', () => {
    for (const ex of EXAMPLES) {
      const c = balance(ex.reactants, ex.products)!
      const side = (list: string[], off: number) => {
        const t: Record<string, number> = {}
        list.forEach((f, i) => {
          for (const [el, n] of Object.entries(parseFormula(f))) t[el] = (t[el] ?? 0) + n * c[off + i]
        })
        return t
      }
      expect(side(ex.reactants, 0)).toEqual(side(ex.products, ex.reactants.length))
    }
  })
  it('agrees with brute-force search for the smallest whole-number coefficients', () => {
    for (const ex of EXAMPLES) {
      const species = [...ex.reactants, ...ex.products]
      const comps = species.map(parseFormula)
      const els = [...new Set(comps.flatMap((c) => Object.keys(c)))]
      let found: number[] | null = null
      const max = 7
      const cur: number[] = []
      const rec = (i: number) => {
        if (found) return
        if (i === species.length) {
          const ok = els.every((el) => comps.reduce((s, c, j) => s + (c[el] ?? 0) * cur[j] * (j < ex.reactants.length ? 1 : -1), 0) === 0)
          if (ok) found = [...cur]
          return
        }
        for (let v = 1; v <= max; v++) {
          cur[i] = v
          rec(i + 1)
        }
      }
      // search by increasing total, so the first hit is the smallest
      const all: number[][] = []
      const gen = (i: number, acc: number[]) => {
        if (i === species.length) return void all.push([...acc])
        for (let v = 1; v <= max; v++) gen(i + 1, [...acc, v])
      }
      gen(0, [])
      all.sort((a, b) => a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0))
      for (const cand of all) {
        if (els.every((el) => comps.reduce((s, c, j) => s + (c[el] ?? 0) * cand[j] * (j < ex.reactants.length ? 1 : -1), 0) === 0)) {
          found = cand
          break
        }
      }
      void rec
      expect(balance(ex.reactants, ex.products), ex.name).toEqual(found)
    }
  })
  it('returns null when it cannot be balanced uniquely', () => {
    expect(balance(['H2'], ['O2'])).toBeNull()
  })
})

describe('limiting reagent', () => {
  it('agrees with consuming reactants one reaction at a time', () => {
    // 2 H2 + O2 -> 2 H2O
    const r = [
      { formula: 'H2', coeff: 2, grams: 10 },
      { formula: 'O2', coeff: 1, grams: 48 },
    ]
    const res = limitingReagent(r)
    // brute force: run the reaction in small steps until a reactant would go negative
    let n = r.map((x) => x.grams / molarMass(x.formula))
    let steps = 0
    const dx = 1e-5
    while (n.every((v, i) => v - dx * r[i].coeff >= 0)) {
      n = n.map((v, i) => v - dx * r[i].coeff)
      steps++
    }
    expect(res.extent).toBeCloseTo(steps * dx, 3)
    // 10 g H2 is 4.96 mol (needs 2.48 mol O2); 48 g O2 is only 1.5 mol, so O2 runs out first.
    expect(res.limitingFormula).toBe('O2')
    expect(res.leftoverMoles[1]).toBeCloseTo(0, 9)
    expect(res.leftoverMoles[0]).toBeCloseTo(10 / molarMass('H2') - 2 * (48 / molarMass('O2')), 9)
  })
  it('theoretical and percent yield; mass is conserved', () => {
    const r = [
      { formula: 'N2', coeff: 1, grams: 28 },
      { formula: 'H2', coeff: 3, grams: 10 },
    ]
    const res = limitingReagent(r)
    expect(res.limitingFormula).toBe('N2')
    const nh3 = theoreticalYield(res.extent, 2, 'NH3')
    expect(nh3).toBeCloseTo(2 * (28 / molarMass('N2')) * molarMass('NH3'), 9)
    const consumed = r.reduce((s, x) => s + res.extent * x.coeff * molarMass(x.formula), 0)
    expect(consumed).toBeCloseTo(nh3, 6) // mass in = mass out
    expect(percentYield(nh3 * 0.8, nh3)).toBeCloseTo(80, 9)
  })
})
