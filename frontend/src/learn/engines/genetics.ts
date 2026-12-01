// Mendelian genetics: gametes, Punnett squares with independent assortment, and phenotype ratios (complete dominance).
/** Split "AaBb" into per-gene allele pairs ["Aa", "Bb"]. */
export const genePairs = (g: string): string[] => {
  const out: string[] = []
  for (let i = 0; i < g.length; i += 2) out.push(g.slice(i, i + 2))
  return out
}

/** All gametes (with multiplicity) produced by a genotype, assuming independent assortment. */
export function gametes(g: string): string[] {
  let out = ['']
  for (const pair of genePairs(g)) out = out.flatMap((s) => [s + pair[0], s + pair[1]])
  return out
}

/** Order each gene pair so the uppercase allele comes first: "aA" -> "Aa". */
export const normalise = (g: string) =>
  genePairs(g)
    .map((p) => (p[0] === p[0].toLowerCase() && p[1] === p[1].toUpperCase() ? p[1] + p[0] : p))
    .join('')

export interface Punnett {
  rowGametes: string[]
  colGametes: string[]
  cells: string[][] // normalised offspring genotypes
}

export function punnett(p1: string, p2: string): Punnett {
  const rowGametes = gametes(p1)
  const colGametes = gametes(p2)
  const cells = rowGametes.map((r) =>
    colGametes.map((c) => {
      let g = ''
      for (let i = 0; i < r.length; i++) g += r[i] + c[i]
      return normalise(g)
    }),
  )
  return { rowGametes, colGametes, cells }
}

export function tally(items: string[]): Record<string, number> {
  const t: Record<string, number> = {}
  for (const i of items) t[i] = (t[i] ?? 0) + 1
  return t
}

/** Phenotype label under complete dominance: dominant letter shown if any uppercase allele is present. */
export function phenotype(g: string): string {
  return genePairs(g)
    .map((p) => (p === p.toLowerCase() ? p[0] : p[0].toUpperCase()))
    .map((l, i) => (l === l.toUpperCase() ? 'dominant' : 'recessive') + (genePairs(g).length > 1 ? `-${i + 1}` : ''))
    .join(' + ')
}

export const genotypeCounts = (p: Punnett) => tally(p.cells.flat())
export const phenotypeCounts = (p: Punnett) => tally(p.cells.flat().map(phenotype))

/** Probability of a specific offspring genotype by multiplying per-gene probabilities. */
export function probabilityProduct(p1: string, p2: string, child: string): number {
  const a = genePairs(p1)
  const b = genePairs(p2)
  const c = genePairs(normalise(child))
  let prob = 1
  for (let i = 0; i < a.length; i++) {
    let n = 0
    for (const x of a[i]) for (const y of b[i]) if (normalise(x + y) === c[i]) n++
    prob *= n / 4
  }
  return prob
}
