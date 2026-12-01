// The normal distribution: density, cumulative probability (via a high-accuracy erf) and its inverse.
export const pdf = (x: number, mu = 0, sigma = 1) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI))

/** erf by series for small |x| and continued fraction for large |x|; accurate to ~1e-15. */
export function erf(x: number): number {
  const ax = Math.abs(x)
  let r: number
  if (ax < 2.5) {
    let sum = ax
    let term = ax
    for (let n = 1; n < 200; n++) {
      term *= (-ax * ax) / n
      const d = term / (2 * n + 1)
      sum += d
      if (Math.abs(d) < 1e-17) break
    }
    r = (2 / Math.sqrt(Math.PI)) * sum
  } else {
    // erfc by continued fraction (Lentz)
    let f = 0
    for (let k = 60; k >= 1; k--) f = k / 2 / (ax + f)
    r = 1 - Math.exp(-ax * ax) / (Math.sqrt(Math.PI) * (ax + f))
  }
  return x < 0 ? -r : r
}

export const cdf = (x: number, mu = 0, sigma = 1) => 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)))
export const between = (a: number, b: number, mu = 0, sigma = 1) => cdf(b, mu, sigma) - cdf(a, mu, sigma)
export const zScore = (x: number, mu: number, sigma: number) => (x - mu) / sigma

/** Value x with P(X <= x) = p, by bisection. */
export function quantile(p: number, mu = 0, sigma = 1): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  let lo = -12
  let hi = 12
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (cdf(mid) < p) lo = mid
    else hi = mid
  }
  return mu + sigma * ((lo + hi) / 2)
}

/** Probability within k standard deviations of the mean. */
export const withinK = (k: number) => between(-k, k)
