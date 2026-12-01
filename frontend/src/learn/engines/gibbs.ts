// Gibbs free energy, spontaneity and the equilibrium constant.
export const R = 8.314462618e-3 // kJ/(mol K)
export const gibbs = (dH: number, dS: number, T: number) => dH - (T * dS) / 1000 // dH kJ/mol, dS J/(mol K)
/** Temperature at which dG = 0 (K), or null if it never changes sign. */
export const crossover = (dH: number, dS: number) => (dS !== 0 ? (dH * 1000) / dS : null)
export const equilibriumConstant = (dG: number, T: number) => Math.exp(-dG / (R * T))
export const dGfromK = (K: number, T: number) => -R * T * Math.log(K)
/** van 't Hoff: K at T2 given K1 at T1 and dH (kJ/mol). */
export const vantHoff = (K1: number, T1: number, T2: number, dH: number) => K1 * Math.exp((-dH / R) * (1 / T2 - 1 / T1))
export type Case = 'always spontaneous' | 'never spontaneous' | 'spontaneous at high T' | 'spontaneous at low T'
export function classify(dH: number, dS: number): Case {
  if (dH < 0 && dS > 0) return 'always spontaneous'
  if (dH > 0 && dS < 0) return 'never spontaneous'
  if (dH > 0 && dS > 0) return 'spontaneous at high T'
  return 'spontaneous at low T'
}
