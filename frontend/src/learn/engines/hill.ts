// Cooperative binding: the Hill equation.
export const saturation = (L: number, K: number, n: number) => Math.pow(L, n) / (Math.pow(K, n) + Math.pow(L, n))
/** Ligand concentration giving fractional saturation theta. */
export const ligandFor = (theta: number, K: number, n: number) => K * Math.pow(theta / (1 - theta), 1 / n)
/** Ratio of the ligand concentration for 90% saturation to that for 10%: 81^(1/n). */
export const switchRatio = (n: number) => Math.pow(81, 1 / n)
/** Hill plot coordinates: log10 L against log10(theta / (1 - theta)); slope is n. */
export const hillPlot = (L: number, K: number, n: number) => ({ x: Math.log10(L), y: Math.log10(saturation(L, K, n) / (1 - saturation(L, K, n))) })
export function fit(L: number[], theta: number[]) {
  const xs = L.map(Math.log10)
  const ys = theta.map((t) => Math.log10(t / (1 - t)))
  const N = xs.length
  const mx = xs.reduce((a, b) => a + b, 0) / N
  const my = ys.reduce((a, b) => a + b, 0) / N
  let sxy = 0
  let sxx = 0
  for (let i = 0; i < N; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my)
    sxx += (xs[i] - mx) ** 2
  }
  const n = sxy / sxx
  const K = Math.pow(10, -(my - n * mx) / n)
  return { n, K }
}
/** Oxygen delivered to tissues: saturation in the lungs minus saturation in the tissues. */
export const delivery = (pLung: number, pTissue: number, K: number, n: number) => saturation(pLung, K, n) - saturation(pTissue, K, n)
