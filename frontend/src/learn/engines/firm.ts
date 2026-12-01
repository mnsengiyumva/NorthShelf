// Costs of a firm with a U-shaped cost curves: VC(q) = a q - b q^2 + c q^3, fixed cost F.
export interface Cost { F: number; a: number; b: number; c: number }

export const vc = (k: Cost, q: number) => k.a * q - k.b * q * q + k.c * q ** 3
export const tc = (k: Cost, q: number) => k.F + vc(k, q)
export const mc = (k: Cost, q: number) => k.a - 2 * k.b * q + 3 * k.c * q * q
export const avc = (k: Cost, q: number) => k.a - k.b * q + k.c * q * q
export const atc = (k: Cost, q: number) => k.F / q + avc(k, q)
export const afc = (k: Cost, q: number) => k.F / q

/** Quantity that minimises average variable cost; there MC = AVC. */
export const minAvcQuantity = (k: Cost) => k.b / (2 * k.c)
export const minAvc = (k: Cost) => avc(k, minAvcQuantity(k))

/** Quantity minimising ATC, found by bisection on MC - ATC (which crosses zero once, from below). */
export function minAtcQuantity(k: Cost): number {
  let lo = minAvcQuantity(k) // MC < ATC here
  let hi = lo + 1
  while (mc(k, hi) < atc(k, hi)) hi *= 2
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2
    if (mc(k, mid) < atc(k, mid)) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
export const minAtc = (k: Cost) => atc(k, minAtcQuantity(k))

/** Profit-maximising quantity at price P: the larger root of P = MC (MC rising), or 0 if shutting down. */
export function profitMaxQuantity(k: Cost, P: number): number {
  const A = 3 * k.c
  const B = -2 * k.b
  const C = k.a - P
  const disc = B * B - 4 * A * C
  if (disc < 0) return 0
  const q = (-B + Math.sqrt(disc)) / (2 * A)
  if (q <= 0) return 0
  // shut down if price does not cover average variable cost
  return P >= avc(k, q) ? q : 0
}

export const profit = (k: Cost, P: number, q: number) => P * q - tc(k, q)

export function decision(k: Cost, P: number) {
  const q = profitMaxQuantity(k, P)
  if (q === 0) return { q: 0, profit: -k.F, action: 'shut down' as const }
  const pr = profit(k, P, q)
  return { q, profit: pr, action: pr >= 0 ? ('produce, profit' as const) : ('produce, minimise loss' as const) }
}
