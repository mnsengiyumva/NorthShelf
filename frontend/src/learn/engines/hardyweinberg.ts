// Hardy-Weinberg equilibrium for one gene with two alleles, plus selection against the recessive homozygote.
export interface Freqs { AA: number; Aa: number; aa: number }

export const genotypeFreqs = (q: number): Freqs => {
  const p = 1 - q
  return { AA: p * p, Aa: 2 * p * q, aa: q * q }
}
export const alleleFreqFromCounts = (n: { AA: number; Aa: number; aa: number }) => {
  const N = n.AA + n.Aa + n.aa
  return { p: (2 * n.AA + n.Aa) / (2 * N), q: (2 * n.aa + n.Aa) / (2 * N) }
}
/** q from the frequency of the recessive phenotype (assumes equilibrium). */
export const qFromRecessive = (aaFreq: number) => Math.sqrt(aaFreq)

/** Chi-square statistic comparing observed counts with Hardy-Weinberg expectations (1 degree of freedom). */
export function chiSquare(n: { AA: number; Aa: number; aa: number }) {
  const N = n.AA + n.Aa + n.aa
  const { q } = alleleFreqFromCounts(n)
  const e = genotypeFreqs(q)
  const exp = { AA: e.AA * N, Aa: e.Aa * N, aa: e.aa * N }
  const chi = (['AA', 'Aa', 'aa'] as const).reduce((s, k) => s + (n[k] - exp[k]) ** 2 / exp[k], 0)
  return { chi, expected: exp, significant: chi > 3.841 }
}

/** One generation of selection against aa (fitness 1 - s) with random mating. */
export const nextQ = (q: number, s: number) => (q * (1 - s * q)) / (1 - s * q * q)

export function selectionTrajectory(q0: number, s: number, gens: number): number[] {
  const out = [q0]
  for (let i = 0; i < gens; i++) out.push(nextQ(out[out.length - 1], s))
  return out
}
