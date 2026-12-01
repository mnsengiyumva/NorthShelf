// Lotka-Volterra predator-prey: x' = a x - b x y, y' = d x y - g y.
import { rk4 } from './ode'
export interface LV { a: number; b: number; d: number; g: number }
export const equilibrium = (p: LV) => ({ x: p.g / p.d, y: p.a / p.b })
/** Conserved quantity along every orbit. */
export const conserved = (p: LV, x: number, y: number) => p.d * x - p.g * Math.log(x) + p.b * y - p.a * Math.log(y)
/** Period of small oscillations about the equilibrium. */
export const smallPeriod = (p: LV) => (2 * Math.PI) / Math.sqrt(p.a * p.g)
export function simulate(p: LV, x0: number, y0: number, T: number, steps = 4000) {
  return rk4((_t, s) => [p.a * s[0] - p.b * s[0] * s[1], p.d * s[0] * s[1] - p.g * s[1]], [x0, y0], 0, T, steps)
}
/** Times of successive prey maxima along a simulated path. */
export function peakTimes(t: number[], x: number[]): number[] {
  const out: number[] = []
  for (let i = 1; i < x.length - 1; i++) if (x[i] > x[i - 1] && x[i] >= x[i + 1]) out.push(t[i])
  return out
}
