// Genetic drift: Wright-Fisher model with N diploid individuals (2N gene copies).
export function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296)
}
function binomial(n: number, p: number, r: () => number) {
  let k = 0
  for (let i = 0; i < n; i++) if (r() < p) k++
  return k
}
/** Allele frequency over time for one population. Stops changing once fixed (0 or 1). */
export function run(N: number, p0: number, gens: number, r: () => number): number[] {
  const out = [p0]
  let p = p0
  for (let g = 0; g < gens; g++) {
    p = binomial(2 * N, p, r) / (2 * N)
    out.push(p)
  }
  return out
}
/** Expected heterozygosity after t generations: H0 (1 - 1/(2N))^t. */
export const expectedHet = (H0: number, N: number, t: number) => H0 * Math.pow(1 - 1 / (2 * N), t)
/** Probability a neutral allele at frequency p0 eventually fixes. */
export const fixationProbability = (p0: number) => p0
/** Mean time to fixation for a neutral allele, in generations (Kimura approximation, 4N generations for rare alleles). */
export const meanFixationTime = (N: number, p0: number) => (p0 >= 1 || p0 <= 0 ? 0 : (-4 * N * (1 - p0) * Math.log(1 - p0)) / p0)
export const sd = (xs: number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length)
}
