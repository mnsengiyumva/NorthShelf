// Linear supply and demand: Qd = a - b P, Qs = c + d P.
export interface Market { a: number; b: number; c: number; d: number }

export const qDemanded = (m: Market, P: number) => Math.max(0, m.a - m.b * P)
export const qSupplied = (m: Market, P: number) => Math.max(0, m.c + m.d * P)

export function equilibrium(m: Market): { P: number; Q: number } {
  const P = (m.a - m.c) / (m.b + m.d)
  return { P, Q: m.a - m.b * P }
}

/** Inverse demand: the maximum price buyers will pay for quantity Q. */
export const demandPrice = (m: Market, Q: number) => (m.a - Q) / m.b
/** Inverse supply: the minimum price sellers need for quantity Q. */
export const supplyPrice = (m: Market, Q: number) => (Q - m.c) / m.d

export function surplus(m: Market, P = equilibrium(m).P, Q = Math.min(qDemanded(m, P), qSupplied(m, P))) {
  // Consumer surplus: area between the demand curve and the price, from 0 to Q.
  // Producer surplus: area between the price and the supply curve, from 0 to Q.
  const consumer = (demandIntegral(m, Q) - P * Q)
  const producer = P * Q - areaUnderSupply(m, Q)
  return { consumer, producer, total: consumer + producer }
}

/** Area under the inverse demand curve from 0 to Q: buyers' total willingness to pay for Q. */
export const demandIntegral = (m: Market, Q: number) => (m.a * Q - 0.5 * Q * Q) / m.b

/** Area under the inverse supply curve from 0 to Q (the sellers' total cost of producing Q). */
export function areaUnderSupply(m: Market, Q: number) {
  // inverse supply P = (Q - c)/d; integral = (Q^2/2 - cQ)/d
  return (0.5 * Q * Q - m.c * Q) / m.d
}

/** Excess supply at price P (positive: surplus; negative: shortage). */
export const excessSupply = (m: Market, P: number) => qSupplied(m, P) - qDemanded(m, P)

/** Price ceiling: if binding, quantity traded is the quantity supplied at the ceiling. */
export function priceControl(m: Market, kind: 'ceiling' | 'floor', P: number) {
  const eq = equilibrium(m)
  const binding = kind === 'ceiling' ? P < eq.P : P > eq.P
  if (!binding) return { binding, Q: eq.Q, shortage: 0, surplusGoods: 0 }
  const qd = qDemanded(m, P)
  const qs = qSupplied(m, P)
  const Q = Math.min(qd, qs)
  return { binding, Q, shortage: Math.max(0, qd - qs), surplusGoods: Math.max(0, qs - qd) }
}
