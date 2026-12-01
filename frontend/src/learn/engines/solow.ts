// The Solow growth model: y = k^alpha, k' = s k^alpha - (n + delta) k  (per worker, continuous time).
export interface Solow { s: number; alpha: number; n: number; delta: number; A?: number }
const A = (p: Solow) => p.A ?? 1
export const output = (p: Solow, k: number) => A(p) * Math.pow(k, p.alpha)
export const investment = (p: Solow, k: number) => p.s * output(p, k)
export const breakEven = (p: Solow, k: number) => (p.n + p.delta) * k
export const steadyK = (p: Solow) => Math.pow((p.s * A(p)) / (p.n + p.delta), 1 / (1 - p.alpha))
export const steadyY = (p: Solow) => output(p, steadyK(p))
export const steadyC = (p: Solow) => (1 - p.s) * steadyY(p)
/** The saving rate that maximises steady-state consumption per worker (golden rule). */
export const goldenRuleS = (p: Solow) => p.alpha
export const kdot = (p: Solow, k: number) => investment(p, k) - breakEven(p, k)
export function path(p: Solow, k0: number, T: number, dt = 0.05): number[] {
  const out = [k0]
  let k = k0
  for (let t = 0; t < T; t += dt) {
    k += dt * kdot(p, k)
    out.push(k)
  }
  return out
}
/** Approximate speed of convergence: the gap closes at rate (1 - alpha)(n + delta). */
export const convergenceRate = (p: Solow) => (1 - p.alpha) * (p.n + p.delta)
export const halfGapTime = (p: Solow) => Math.LN2 / convergenceRate(p)
