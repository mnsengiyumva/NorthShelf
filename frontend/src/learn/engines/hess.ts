// Thermochemistry: calorimetry and reaction enthalpies from standard enthalpies of formation.
import { balance } from './stoich'

/** Standard enthalpies of formation at 25 C, kJ/mol. */
export const DHF: Record<string, number> = {
  CH4: -74.8, C2H6: -84.7, C3H8: -103.8, C2H5OH: -277.6, C6H12O6: -1273.3, CO2: -393.5, CO: -110.5,
  H2O: -285.8, 'H2O(g)': -241.8, O2: 0, H2: 0, N2: 0, C: 0, NH3: -45.9, NO: 90.3, NO2: 33.2, HCl: -92.3,
  CaO: -635.1, CaCO3: -1206.9, Fe2O3: -824.2, Al2O3: -1675.7, Fe: 0, Al: 0, SO2: -296.8, SO3: -395.7, H2S: -20.6,
}

export interface ReactionEnthalpy { coeffs: number[]; dH: number }

/** dH of a balanced reaction = sum n dHf(products) - sum n dHf(reactants). */
export function reactionEnthalpy(reactants: string[], products: string[]): ReactionEnthalpy | null {
  const all = [...reactants, ...products]
  if (all.some((s) => DHF[s] === undefined)) return null
  let c: number[] | null
  try {
    c = balance(reactants, products)
  } catch {
    return null
  }
  if (!c) return null
  let dH = 0
  c.forEach((n, i) => {
    const sign = i < reactants.length ? -1 : 1
    dH += sign * n * DHF[all[i]]
  })
  return { coeffs: c, dH }
}

/** Heat q = m c dT in joules (m in g, c in J/(g K)). */
export const heat = (m: number, c: number, dT: number) => m * c * dT
/** Final temperature when two bodies at T1 and T2 reach thermal equilibrium (no losses). */
export const mixTemperature = (m1: number, c1: number, T1: number, m2: number, c2: number, T2: number) => (m1 * c1 * T1 + m2 * c2 * T2) / (m1 * c1 + m2 * c2)
/** Enthalpy change per mole from a coffee-cup calorimeter: dH = -q_solution / n. */
export const enthalpyFromCalorimeter = (massSolution: number, c: number, dT: number, moles: number) => -(massSolution * c * dT) / moles / 1000
/** Hess's law: combine step enthalpies with multipliers. */
export const hess = (steps: { dH: number; factor: number }[]) => steps.reduce((s, x) => s + x.dH * x.factor, 0)
