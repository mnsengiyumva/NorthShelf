// Price elasticity of demand.
/** Midpoint (arc) elasticity between two points. */
export function midpoint(P1: number, Q1: number, P2: number, Q2: number) {
  return ((Q2 - Q1) / ((Q1 + Q2) / 2)) / ((P2 - P1) / ((P1 + P2) / 2))
}
/** Point elasticity for linear demand Q = a - bP at price P. */
export const pointLinear = (a: number, b: number, P: number) => (-b * P) / (a - b * P)
export type Kind = 'elastic' | 'inelastic' | 'unit'
export const classify = (e: number): Kind => (Math.abs(e) > 1 + 1e-9 ? 'elastic' : Math.abs(e) < 1 - 1e-9 ? 'inelastic' : 'unit')
export const revenue = (a: number, b: number, P: number) => P * Math.max(0, a - b * P)
/** Price that maximises revenue for linear demand: where elasticity is -1. */
export const revenueMaxPrice = (a: number, b: number) => a / (2 * b)
/** Approximate % change in quantity for a % change in price. */
export const percentChangeQ = (e: number, percentChangeP: number) => e * percentChangeP
/** Income or cross-price elasticity from two observations. */
export const simple = (x1: number, y1: number, x2: number, y2: number) => midpoint(x1, y1, x2, y2)
