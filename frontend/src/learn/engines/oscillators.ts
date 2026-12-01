// Damped harmonic oscillator x'' + 2 zeta w0 x' + w0^2 x = 0 with x(0) = x0, x'(0) = v0.
export type Regime = 'undamped' | 'underdamped' | 'critically damped' | 'overdamped'
export const regime = (zeta: number): Regime => (zeta === 0 ? 'undamped' : zeta < 1 - 1e-9 ? 'underdamped' : zeta > 1 + 1e-9 ? 'overdamped' : 'critically damped')
export const naturalOmega = (k: number, m: number) => Math.sqrt(k / m)
export const dampingRatio = (c: number, k: number, m: number) => c / (2 * Math.sqrt(k * m))
export const qFactor = (zeta: number) => 1 / (2 * zeta)
export const dampedOmega = (w0: number, zeta: number) => w0 * Math.sqrt(1 - zeta * zeta)
export const period = (w0: number, zeta: number) => (2 * Math.PI) / dampedOmega(w0, zeta)

export function position(w0: number, zeta: number, x0: number, v0: number, t: number): number {
  if (zeta === 0) return x0 * Math.cos(w0 * t) + (v0 / w0) * Math.sin(w0 * t)
  if (zeta < 1 - 1e-9) {
    const wd = dampedOmega(w0, zeta)
    return Math.exp(-zeta * w0 * t) * (x0 * Math.cos(wd * t) + ((v0 + zeta * w0 * x0) / wd) * Math.sin(wd * t))
  }
  if (zeta > 1 + 1e-9) {
    const s = w0 * Math.sqrt(zeta * zeta - 1)
    const r1 = -zeta * w0 + s
    const r2 = -zeta * w0 - s
    const A = (v0 - r2 * x0) / (r1 - r2)
    const B = x0 - A
    return A * Math.exp(r1 * t) + B * Math.exp(r2 * t)
  }
  return Math.exp(-w0 * t) * (x0 + (v0 + w0 * x0) * t)
}
/** Energy per unit mass at time t (kinetic + potential), using a numerical derivative of position. */
export function energy(w0: number, zeta: number, x0: number, v0: number, t: number): number {
  const h = 1e-6
  const v = (position(w0, zeta, x0, v0, t + h) - position(w0, zeta, x0, v0, t - h)) / (2 * h)
  const x = position(w0, zeta, x0, v0, t)
  return 0.5 * v * v + 0.5 * w0 * w0 * x * x
}
/** Time for the envelope of an underdamped oscillation to fall to 1/e: 1/(zeta w0). */
export const decayTime = (w0: number, zeta: number) => 1 / (zeta * w0)
