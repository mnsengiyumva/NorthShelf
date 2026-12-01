// Exponential models y = a * b^t, and the logarithm as the inverse.
export interface Model {
  a: number // initial amount
  b: number // growth factor per unit of time (b > 1 growth, 0 < b < 1 decay)
}
export const value = (m: Model, t: number) => m.a * Math.pow(m.b, t)

/** Time to reach y: t = log_b(y / a) = ln(y/a) / ln(b). */
export function timeToReach(m: Model, y: number): number {
  return Math.log(y / m.a) / Math.log(m.b)
}
export const doublingTime = (b: number) => Math.log(2) / Math.log(b)
export const halfLife = (b: number) => Math.log(0.5) / Math.log(b)

/** Fit y = a b^t through two points (t1,y1), (t2,y2). */
export function fitTwoPoints(t1: number, y1: number, t2: number, y2: number): Model {
  const b = Math.pow(y2 / y1, 1 / (t2 - t1))
  return { a: y1 / Math.pow(b, t1), b }
}

/** Growth factor per period from a percentage rate: 5% growth -> 1.05, 8% decay -> 0.92. */
export const factorFromRate = (ratePercent: number) => 1 + ratePercent / 100

/** Compound interest, n compounding periods a year. */
export const compound = (P: number, r: number, n: number, years: number) => P * Math.pow(1 + r / n, n * years)
export const continuous = (P: number, r: number, years: number) => P * Math.exp(r * years)

/** Logarithm with any base. */
export const logBase = (base: number, x: number) => Math.log(x) / Math.log(base)

/** pH-style and half-life-style decay: amount remaining after t with half-life h. */
export const remaining = (a: number, halfLifeTime: number, t: number) => a * Math.pow(0.5, t / halfLifeTime)
