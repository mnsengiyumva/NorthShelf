// The Keynesian cross: C = a + b (Y - T), planned spending AE = C + I + G.
export interface Economy { a: number; b: number; I: number; G: number; T: number }

export const consumption = (e: Economy, Y: number) => e.a + e.b * (Y - e.T)
export const plannedSpending = (e: Economy, Y: number) => consumption(e, Y) + e.I + e.G
export const equilibriumIncome = (e: Economy) => (e.a - e.b * e.T + e.I + e.G) / (1 - e.b)
export const spendingMultiplier = (e: Economy) => 1 / (1 - e.b)
export const taxMultiplier = (e: Economy) => -e.b / (1 - e.b)
export const balancedBudgetMultiplier = (e: Economy) => spendingMultiplier(e) + taxMultiplier(e)

/** Round by round: each round's income is the previous round's spending that is re-spent. */
export function rounds(b: number, injection: number, n: number): number[] {
  const out: number[] = []
  let x = injection
  for (let i = 0; i < n; i++) {
    out.push(x)
    x *= b
  }
  return out
}

/** Income path when output adjusts to planned spending each period: Y_{t+1} = AE(Y_t). */
export function adjust(e: Economy, Y0: number, periods: number): number[] {
  const out = [Y0]
  for (let i = 0; i < periods; i++) out.push(plannedSpending(e, out[out.length - 1]))
  return out
}

export const unplannedInventory = (e: Economy, Y: number) => Y - plannedSpending(e, Y)
/** Extra government spending needed to close a gap between equilibrium and target income. */
export const spendingNeeded = (e: Economy, targetY: number) => (targetY - equilibriumIncome(e)) / spendingMultiplier(e)
