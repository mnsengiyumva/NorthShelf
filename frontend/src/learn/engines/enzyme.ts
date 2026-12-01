// Enzyme kinetics: Michaelis-Menten, Lineweaver-Burk and reversible inhibition.
export type Inhibition = 'none' | 'competitive' | 'noncompetitive' | 'uncompetitive'

export interface Enzyme { Vmax: number; Km: number }

export const rate = (e: Enzyme, S: number) => (e.Vmax * S) / (e.Km + S)

/** Apparent constants in the presence of inhibitor concentration I with inhibition constant Ki. */
export function apparent(e: Enzyme, kind: Inhibition, I: number, Ki: number): Enzyme {
  const a = 1 + I / Ki
  if (kind === 'competitive') return { Vmax: e.Vmax, Km: e.Km * a }
  if (kind === 'noncompetitive') return { Vmax: e.Vmax / a, Km: e.Km }
  if (kind === 'uncompetitive') return { Vmax: e.Vmax / a, Km: e.Km / a }
  return e
}

export const lineweaver = (e: Enzyme, S: number) => ({ x: 1 / S, y: 1 / rate(e, S) })

/** Least-squares line fit. */
export function fitLine(xs: number[], ys: number[]) {
  const n = xs.length
  const mx = xs.reduce((a, b) => a + b, 0) / n
  const my = ys.reduce((a, b) => a + b, 0) / n
  let sxy = 0
  let sxx = 0
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) ** 2
  }
  const slope = sxy / sxx
  return { slope, intercept: my - slope * mx }
}

/** Estimate Vmax and Km from (S, v) data using a Lineweaver-Burk fit: 1/v = (Km/Vmax)(1/S) + 1/Vmax. */
export function fitLineweaver(S: number[], v: number[]): Enzyme {
  const { slope, intercept } = fitLine(S.map((s) => 1 / s), v.map((x) => 1 / x))
  const Vmax = 1 / intercept
  return { Vmax, Km: slope * Vmax }
}

/** Fraction of Vmax reached at substrate S: S / (Km + S). */
export const saturation = (e: Enzyme, S: number) => S / (e.Km + S)
/** Substrate needed to reach a given fraction f of Vmax. */
export const substrateFor = (e: Enzyme, f: number) => (f * e.Km) / (1 - f)
