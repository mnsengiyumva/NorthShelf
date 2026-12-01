// Electrochemical cells: standard potentials, the Nernst equation and links to thermodynamics.
export const F = 96485.33212 // C/mol
export const R = 8.314462618 // J/(mol K)

/** Standard reduction potentials in volts (25 C). */
export const E0: Record<string, { half: string; E: number; n: number }> = {
  Li: { half: 'Li⁺ + e⁻ → Li', E: -3.04, n: 1 },
  Mg: { half: 'Mg²⁺ + 2e⁻ → Mg', E: -2.37, n: 2 },
  Al: { half: 'Al³⁺ + 3e⁻ → Al', E: -1.66, n: 3 },
  Zn: { half: 'Zn²⁺ + 2e⁻ → Zn', E: -0.76, n: 2 },
  Fe: { half: 'Fe²⁺ + 2e⁻ → Fe', E: -0.44, n: 2 },
  Ni: { half: 'Ni²⁺ + 2e⁻ → Ni', E: -0.25, n: 2 },
  Pb: { half: 'Pb²⁺ + 2e⁻ → Pb', E: -0.13, n: 2 },
  Cu: { half: 'Cu²⁺ + 2e⁻ → Cu', E: 0.34, n: 2 },
  Ag: { half: 'Ag⁺ + e⁻ → Ag', E: 0.8, n: 1 },
}
export const cellE0 = (cathode: string, anode: string) => E0[cathode].E - E0[anode].E
export const electronsTransferred = (cathode: string, anode: string) => {
  const a = E0[cathode].n
  const b = E0[anode].n
  const g = (x: number, y: number): number => (y === 0 ? x : g(y, x % y))
  return (a * b) / g(a, b)
}
/** Nernst equation: E = E0 - (RT/nF) ln Q. */
export const nernst = (E0cell: number, n: number, Q: number, T = 298.15) => E0cell - ((R * T) / (n * F)) * Math.log(Q)
/** Delta G in kJ/mol of reaction: -nFE. */
export const deltaG = (n: number, E: number) => (-n * F * E) / 1000
/** Equilibrium constant from the standard potential. */
export const kFromE0 = (E0cell: number, n: number, T = 298.15) => Math.exp((n * F * E0cell) / (R * T))
/** Reaction quotient for M_anode^{a+} + ... cell: Q = [anode ion] / [cathode ion] (equal charges). */
export const quotient = (anodeIon: number, cathodeIon: number) => anodeIon / cathodeIon
/** Mass plated, in grams, by current I for t seconds: m = I t M / (n F). */
export const massPlated = (I: number, t: number, molarMass: number, n: number) => (I * t * molarMass) / (n * F)
