// A per-unit tax in a linear market: Qd = a - bP, Qs = c + dP.
import { demandIntegral, equilibrium, areaUnderSupply, type Market } from './market'

export function withTax(m: Market, t: number) {
  const e0 = equilibrium(m)
  // Buyers pay Pc, sellers keep Pp = Pc - t. Solve a - b Pc = c + d (Pc - t).
  const Pc = (m.a - m.c + m.d * t) / (m.b + m.d)
  const Pp = Pc - t
  const Q = m.a - m.b * Pc
  const revenue = t * Q
  const buyerBurden = Pc - e0.P
  const sellerBurden = e0.P - Pp
  const dwl = 0.5 * t * (e0.Q - Q)
  const csBefore = demandIntegral(m, e0.Q) - e0.P * e0.Q
  const psBefore = e0.P * e0.Q - areaUnderSupply(m, e0.Q)
  const csAfter = demandIntegral(m, Q) - Pc * Q
  const psAfter = Pp * Q - areaUnderSupply(m, Q)
  return { Pc, Pp, Q, revenue, buyerBurden, sellerBurden, dwl, csBefore, psBefore, csAfter, psAfter, buyerShare: buyerBurden / t, sellerShare: sellerBurden / t }
}

/** Tax on buyers instead of sellers: buyers pay P + t. Same real outcome. */
export function withTaxOnBuyers(m: Market, t: number) {
  // sellers receive P, buyers pay P + t: a - b (P + t) = c + d P
  const Pp = (m.a - m.c - m.b * t) / (m.b + m.d)
  const Pc = Pp + t
  return { Pc, Pp, Q: m.c + m.d * Pp }
}

/**
 * The tax that raises the most revenue. Quantity falls by k per unit of tax, with k = bd/(b+d),
 * so revenue t(Q0 - kt) peaks at t = Q0 / (2k).
 */
export const revenueMaxTax = (m: Market) => (equilibrium(m).Q * (m.b + m.d)) / (2 * m.b * m.d)
