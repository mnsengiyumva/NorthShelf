// The ideal gas law and its special cases. Units: pressure in kPa, volume in L, temperature in K.
export const R = 8.314462618 // L·kPa/(mol·K)
export const toKelvin = (c: number) => c + 273.15
export const toCelsius = (k: number) => k - 273.15

export const pressure = (n: number, V: number, T: number) => (n * R * T) / V
export const volume = (n: number, P: number, T: number) => (n * R * T) / P
export const temperature = (n: number, P: number, V: number) => (P * V) / (n * R)
export const moles = (P: number, V: number, T: number) => (P * V) / (R * T)

/** Combined gas law for a fixed amount of gas: P1 V1 / T1 = P2 V2 / T2. Solve for V2. */
export const combinedV2 = (P1: number, V1: number, T1: number, P2: number, T2: number) => (P1 * V1 * T2) / (T1 * P2)

export const boyleP2 = (P1: number, V1: number, V2: number) => (P1 * V1) / V2
export const charlesV2 = (V1: number, T1: number, T2: number) => (V1 * T2) / T1
export const gayLussacP2 = (P1: number, T1: number, T2: number) => (P1 * T2) / T1

/** Dalton: partial pressure of each gas = mole fraction × total pressure. */
export function partialPressures(molesList: number[], total: number): number[] {
  const n = molesList.reduce((a, b) => a + b, 0)
  return molesList.map((m) => (m / n) * total)
}

/** Molar volume at the given conditions (L/mol). */
export const molarVolume = (P: number, T: number) => (R * T) / P

export const STP = { P: 101.325, T: 273.15 } // 1 atm, 0 °C
