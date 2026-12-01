// Falling with air resistance, from Newton's second law.
export const G = 9.81
/** Terminal speed with quadratic drag F = k v^2. */
export const terminalQuadratic = (m: number, k: number, g = G) => Math.sqrt((m * g) / k)
/** Terminal speed with linear drag F = b v. */
export const terminalLinear = (m: number, b: number, g = G) => (m * g) / b
/** Quadratic drag, dropped from rest: v(t) = vt tanh(g t / vt). */
export const vQuadratic = (vt: number, t: number, g = G) => vt * Math.tanh((g * t) / vt)
/** Distance fallen: (vt^2/g) ln cosh(g t / vt). */
export const xQuadratic = (vt: number, t: number, g = G) => ((vt * vt) / g) * Math.log(Math.cosh((g * t) / vt))
/** Linear drag: v(t) = vt (1 - e^{-t/tau}), tau = vt / g. */
export const vLinear = (vt: number, t: number, g = G) => vt * (1 - Math.exp((-g * t) / vt))
export const xLinear = (vt: number, t: number, g = G) => vt * t - ((vt * vt) / g) * (1 - Math.exp((-g * t) / vt))
/** Time to reach a fraction f of terminal speed, quadratic drag. */
export const timeToFraction = (vt: number, f: number, g = G) => (vt / g) * Math.atanh(f)
export const drag = (k: number, v: number) => k * v * v
