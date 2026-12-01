// Acid-base chemistry: pH, buffers and titration of a monoprotic acid with a strong base.
export const KW = 1e-14
export const pKa = (Ka: number) => -Math.log10(Ka)
export const pH = (h: number) => -Math.log10(h)

export interface Titration {
  Ca: number // acid concentration (M)
  Va: number // acid volume (L)
  Cb: number // base concentration (M), a strong base such as NaOH
  Ka: number // acid dissociation constant; Infinity for a strong acid
}

/** Volume of base (L) needed to reach the equivalence point. */
export const equivalenceVolume = (t: Titration) => (t.Ca * t.Va) / t.Cb

/**
 * Exact pH after adding Vb litres of base, from the charge balance
 *   [H+] + [Na+] = [A-] + [OH-]
 * with [A-] = Ct Ka / (Ka + [H+]) (all of A- if the acid is strong). Solved by bisection on pH.
 */
export function titrationPH(t: Titration, Vb: number): number {
  const Vt = t.Va + Vb
  const Ct = (t.Ca * t.Va) / Vt
  const Na = (t.Cb * Vb) / Vt
  const residual = (ph: number) => {
    const h = Math.pow(10, -ph)
    const aMinus = t.Ka === Infinity ? Ct : (Ct * t.Ka) / (t.Ka + h)
    return h + Na - aMinus - KW / h // increasing in pH? (h falls, so this falls): sign handled below
  }
  let lo = -1
  let hi = 15
  // residual is decreasing in pH: positive at low pH, negative at high pH
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (residual(mid) > 0) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}

export function curve(t: Titration, maxV: number, n = 300) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const v = (maxV * i) / n
    return { v, pH: titrationPH(t, v) }
  })
}

/** Henderson–Hasselbalch estimate for a buffer made of weak acid HA and its conjugate base A-. */
export const buffer = (pKaValue: number, baseConc: number, acidConc: number) => pKaValue + Math.log10(baseConc / acidConc)

/** The usual approximation for a weak acid of concentration C: [H+] = sqrt(Ka C). */
export const weakAcidApprox = (Ka: number, C: number) => pH(Math.sqrt(Ka * C))

/** Species concentrations at a titration point, for checking the equilibrium relations. */
export function species(t: Titration, Vb: number) {
  const Vt = t.Va + Vb
  const Ct = (t.Ca * t.Va) / Vt
  const Na = (t.Cb * Vb) / Vt
  const h = Math.pow(10, -titrationPH(t, Vb))
  const A = t.Ka === Infinity ? Ct : (Ct * t.Ka) / (t.Ka + h)
  return { h, oh: KW / h, Na, A, HA: Ct - A, Ct }
}

export const INDICATORS = [
  { name: 'Methyl orange', lo: 3.1, hi: 4.4 },
  { name: 'Methyl red', lo: 4.4, hi: 6.2 },
  { name: 'Bromothymol blue', lo: 6.0, hi: 7.6 },
  { name: 'Phenolphthalein', lo: 8.2, hi: 10.0 },
]

/** The indicator whose colour-change range contains the pH at equivalence, if any. */
export const bestIndicator = (phEq: number) => INDICATORS.find((i) => phEq >= i.lo && phEq <= i.hi) ?? INDICATORS.reduce((b, i) => (Math.abs((i.lo + i.hi) / 2 - phEq) < Math.abs((b.lo + b.hi) / 2 - phEq) ? i : b))
