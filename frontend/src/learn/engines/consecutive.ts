// Consecutive first-order reactions A -> B -> C and the steady-state approximation.
export interface State { A: number; B: number; C: number }

export function concentrations(A0: number, k1: number, k2: number, t: number): State {
  const A = A0 * Math.exp(-k1 * t)
  let B: number
  if (Math.abs(k1 - k2) < 1e-12) B = A0 * k1 * t * Math.exp(-k1 * t)
  else B = ((A0 * k1) / (k2 - k1)) * (Math.exp(-k1 * t) - Math.exp(-k2 * t))
  return { A, B, C: A0 - A - B }
}
/** Time at which the intermediate B peaks. */
export const timeOfMaxB = (k1: number, k2: number) => (Math.abs(k1 - k2) < 1e-12 ? 1 / k1 : Math.log(k2 / k1) / (k2 - k1))
/** Steady-state approximation: d[B]/dt = 0 gives [B] = (k1/k2)[A]. */
export const steadyStateB = (A0: number, k1: number, k2: number, t: number) => (k1 / k2) * A0 * Math.exp(-k1 * t)
/** C formed if B were treated at steady state: rate = k1 [A], so [C] = A0 (1 - e^{-k1 t}). */
export const approxC = (A0: number, k1: number, t: number) => A0 * (1 - Math.exp(-k1 * t))
export const slowStep = (k1: number, k2: number) => (k1 < k2 ? 'first step' : k2 < k1 ? 'second step' : 'both equally')
