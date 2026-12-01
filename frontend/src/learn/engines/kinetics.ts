// Reaction rates: integrated rate laws, half-life, determining the order from data, and Arrhenius.
export type Order = 0 | 1 | 2

/** Concentration of reactant A at time t, for a rate law rate = k [A]^n. */
export function conc(order: Order, k: number, A0: number, t: number): number {
  if (order === 0) return Math.max(0, A0 - k * t)
  if (order === 1) return A0 * Math.exp(-k * t)
  return A0 / (1 + k * A0 * t)
}

export function halfLife(order: Order, k: number, A0: number): number {
  if (order === 0) return A0 / (2 * k)
  if (order === 1) return Math.LN2 / k
  return 1 / (k * A0)
}

/** The value that gives a straight line against t for each order. */
export const linearised = (order: Order, A: number) => (order === 0 ? A : order === 1 ? Math.log(A) : 1 / A)
export const LINEAR_LABEL: Record<Order, string> = { 0: '[A] vs t', 1: 'ln[A] vs t', 2: '1/[A] vs t' }

export interface Fit {
  slope: number
  intercept: number
  r2: number
}

export function linearFit(xs: number[], ys: number[]): Fit {
  const n = xs.length
  const mx = xs.reduce((a, b) => a + b, 0) / n
  const my = ys.reduce((a, b) => a + b, 0) / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - mx) ** 2
    sxy += (xs[i] - mx) * (ys[i] - my)
    syy += (ys[i] - my) ** 2
  }
  const slope = sxy / sxx
  const intercept = my - slope * mx
  const r2 = syy === 0 ? 1 : (sxy * sxy) / (sxx * syy)
  return { slope, intercept, r2 }
}

/** Fit all three linearisations and report which gives the straightest line. */
export function fitOrder(t: number[], A: number[]): { best: Order; fits: Record<Order, Fit> } {
  const fits = {} as Record<Order, Fit>
  for (const o of [0, 1, 2] as Order[]) fits[o] = linearFit(t, A.map((a) => linearised(o, a)))
  let best: Order = 0
  for (const o of [1, 2] as Order[]) if (fits[o].r2 > fits[best].r2) best = o
  return { best, fits }
}

/** Rate constant from the fitted slope: zero order slope = -k, first = -k, second = +k. */
export const kFromSlope = (order: Order, slope: number) => (order === 2 ? slope : -slope)

export const R_GAS = 8.314462618 // J/(mol K)
export const arrhenius = (Aprefactor: number, Ea: number, T: number) => Aprefactor * Math.exp(-Ea / (R_GAS * T))
/** Activation energy (J/mol) from rate constants at two temperatures. */
export const activationEnergy = (k1: number, T1: number, k2: number, T2: number) => (R_GAS * Math.log(k2 / k1)) / (1 / T1 - 1 / T2)
