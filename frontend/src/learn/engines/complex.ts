// Complex numbers: arithmetic, polar form, de Moivre and roots.
export interface C { re: number; im: number }
export const c = (re: number, im = 0): C => ({ re, im })
export const add = (a: C, b: C): C => c(a.re + b.re, a.im + b.im)
export const sub = (a: C, b: C): C => c(a.re - b.re, a.im - b.im)
export const mul = (a: C, b: C): C => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re)
export const conj = (a: C): C => c(a.re, -a.im)
export const abs = (a: C) => Math.hypot(a.re, a.im)
export const arg = (a: C) => Math.atan2(a.im, a.re)
export function div(a: C, b: C): C {
  const d = b.re * b.re + b.im * b.im
  return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d)
}
export const fromPolar = (r: number, theta: number): C => c(r * Math.cos(theta), r * Math.sin(theta))
export function pow(a: C, n: number): C {
  // de Moivre for integer n
  const r = abs(a)
  const t = arg(a)
  return fromPolar(Math.pow(r, n), n * t)
}
/** All n nth roots of a, k = 0..n-1. */
export function roots(a: C, n: number): C[] {
  const r = Math.pow(abs(a), 1 / n)
  const t = arg(a)
  return Array.from({ length: n }, (_, k) => fromPolar(r, (t + 2 * Math.PI * k) / n))
}
export function format(a: C, digits = 3): string {
  const f = (v: number) => (Math.abs(v) < 1e-9 ? '0' : +v.toFixed(digits) + '')
  const re = f(a.re)
  const imAbs = f(Math.abs(a.im))
  if (imAbs === '0') return re
  const sign = a.im < 0 ? '−' : '+'
  const im = imAbs === '1' ? 'i' : `${imAbs}i`
  return re === '0' ? `${a.im < 0 ? '−' : ''}${im}` : `${re} ${sign} ${im}`
}
