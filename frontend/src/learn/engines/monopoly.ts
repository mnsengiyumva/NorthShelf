// A monopolist facing linear demand P = a - bQ with constant marginal cost c.
export interface Mono { a: number; b: number; c: number }

export const price = (m: Mono, Q: number) => m.a - m.b * Q
export const marginalRevenue = (m: Mono, Q: number) => m.a - 2 * m.b * Q
export const profit = (m: Mono, Q: number, fixed = 0) => (price(m, Q) - m.c) * Q - fixed
export const monopolyQ = (m: Mono) => (m.a - m.c) / (2 * m.b)
export const monopolyP = (m: Mono) => price(m, monopolyQ(m))
export const competitiveQ = (m: Mono) => (m.a - m.c) / m.b
export const competitiveP = (m: Mono) => m.c
export const deadweightLoss = (m: Mono) => ((m.a - m.c) ** 2) / (8 * m.b)
export const consumerSurplus = (m: Mono, Q: number) => 0.5 * Q * (m.a - price(m, Q))
export const monopolyProfit = (m: Mono) => profit(m, monopolyQ(m))
/** Price elasticity of demand at quantity Q. */
export const elasticityAt = (m: Mono, Q: number) => -(price(m, Q) / (m.b * Q))
/** Lerner index (P - MC)/P. */
export const lerner = (m: Mono) => (monopolyP(m) - m.c) / monopolyP(m)
/** A perfectly price-discriminating monopolist sells the efficient quantity and takes all surplus. */
export const perfectDiscriminationProfit = (m: Mono) => 0.5 * competitiveQ(m) * (m.a - m.c)
