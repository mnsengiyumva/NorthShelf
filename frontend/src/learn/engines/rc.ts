// First-order transients: RC and RL circuits.
export const tauRC = (R: number, C: number) => R * C
export const tauRL = (L: number, R: number) => L / R
export const charging = (V0: number, tau: number, t: number) => V0 * (1 - Math.exp(-t / tau))
export const discharging = (V0: number, tau: number, t: number) => V0 * Math.exp(-t / tau)
export const timeToFraction = (tau: number, f: number) => -tau * Math.log(1 - f)
export const capacitorEnergy = (C: number, V: number) => 0.5 * C * V * V
export const currentRC = (V0: number, R: number, tau: number, t: number) => (V0 / R) * Math.exp(-t / tau)
/** Energy dissipated in the resistor while charging from t = 0 to t (closed form of the integral of I^2 R). */
export const heatInResistor = (V0: number, R: number, tau: number, t: number) => ((V0 * V0) / R) * (tau / 2) * (1 - Math.exp((-2 * t) / tau))
/** Inductor current after the switch closes, I = (V/R)(1 - e^{-t/tau}). */
export const inductorCurrent = (V: number, R: number, tau: number, t: number) => (V / R) * (1 - Math.exp(-t / tau))
