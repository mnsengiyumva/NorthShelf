// Consumer choice with Cobb-Douglas utility U = x^a y^(1-a) and a budget Px x + Py y = I.
export interface Prefs { a: number }
export interface Budget { Px: number; Py: number; I: number }

export const utility = (p: Prefs, x: number, y: number) => Math.pow(x, p.a) * Math.pow(y, 1 - p.a)
export const bundleCost = (b: Budget, x: number, y: number) => b.Px * x + b.Py * y
/** Utility-maximising bundle: spend share a of income on x and 1 - a on y. */
export const optimum = (p: Prefs, b: Budget) => ({ x: (p.a * b.I) / b.Px, y: ((1 - p.a) * b.I) / b.Py })
/** Marginal rate of substitution: how much y the consumer will give up for one more x. */
export const mrs = (p: Prefs, x: number, y: number) => (p.a / (1 - p.a)) * (y / x)
/** The y on the indifference curve of utility u at quantity x. */
export const indifferenceY = (p: Prefs, u: number, x: number) => Math.pow(u / Math.pow(x, p.a), 1 / (1 - p.a))
/** Cheapest spending that reaches utility u (expenditure function). */
export const expenditure = (p: Prefs, Px: number, Py: number, u: number) => u * Math.pow(Px / p.a, p.a) * Math.pow(Py / (1 - p.a), 1 - p.a)
/** Compensated (Hicksian) bundle at prices with utility u. */
export function hicksian(p: Prefs, Px: number, Py: number, u: number) {
  const e = expenditure(p, Px, Py, u)
  return { x: (p.a * e) / Px, y: ((1 - p.a) * e) / Py }
}
/** Effect of a change in the price of x, split into substitution and income effects (in units of x). */
export function slutsky(p: Prefs, before: Budget, newPx: number) {
  const o0 = optimum(p, before)
  const u0 = utility(p, o0.x, o0.y)
  const o1 = optimum(p, { ...before, Px: newPx })
  const h = hicksian(p, newPx, before.Py, u0)
  return { start: o0.x, end: o1.x, substitution: h.x - o0.x, income: o1.x - h.x, total: o1.x - o0.x }
}
