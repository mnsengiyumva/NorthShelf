import { describe, expect, it } from 'vitest'
import { adjust, balancedBudgetMultiplier, equilibriumIncome, plannedSpending, rounds, spendingMultiplier, spendingNeeded, taxMultiplier, unplannedInventory } from './keynes'

const E = { a: 100, b: 0.8, I: 200, G: 300, T: 250 }

describe('Keynesian cross', () => {
  it('at equilibrium income equals planned spending', () => {
    const Y = equilibriumIncome(E)
    expect(plannedSpending(E, Y)).toBeCloseTo(Y, 8)
    expect(unplannedInventory(E, Y)).toBeCloseTo(0, 8)
  })
  it('multiplier = 1/(1 - MPC)', () => {
    expect(spendingMultiplier(E)).toBeCloseTo(5, 12)
    expect(taxMultiplier(E)).toBeCloseTo(-4, 12)
  })
  it('the multiplier equals the change in equilibrium income per unit of extra spending', () => {
    const Y0 = equilibriumIncome(E)
    const Y1 = equilibriumIncome({ ...E, G: E.G + 10 })
    expect((Y1 - Y0) / 10).toBeCloseTo(spendingMultiplier(E), 10)
    const Y2 = equilibriumIncome({ ...E, T: E.T + 10 })
    expect((Y2 - Y0) / 10).toBeCloseTo(taxMultiplier(E), 10)
  })
  it('the sum of the spending rounds converges to multiplier x injection', () => {
    const r = rounds(0.8, 100, 200)
    expect(r.reduce((s, x) => s + x, 0)).toBeCloseTo(500, 8)
    expect(r[1]).toBeCloseTo(80, 12)
    expect(rounds(0.8, 100, 3).reduce((s, x) => s + x, 0)).toBeCloseTo(100 + 80 + 64, 10)
  })
  it('output adjusting to planned spending converges to the equilibrium', () => {
    const path = adjust(E, 500, 200)
    expect(path.at(-1)).toBeCloseTo(equilibriumIncome(E), 6)
    // and from above too
    expect(adjust(E, 5000, 200).at(-1)).toBeCloseTo(equilibriumIncome(E), 6)
  })
  it('unplanned inventories are positive above equilibrium and negative below', () => {
    const Y = equilibriumIncome(E)
    expect(unplannedInventory(E, Y + 100)).toBeGreaterThan(0)
    expect(unplannedInventory(E, Y - 100)).toBeLessThan(0)
  })
  it('balanced budget multiplier is 1', () => {
    expect(balancedBudgetMultiplier(E)).toBeCloseTo(1, 12)
    const Y0 = equilibriumIncome(E)
    const Y1 = equilibriumIncome({ ...E, G: E.G + 50, T: E.T + 50 })
    expect(Y1 - Y0).toBeCloseTo(50, 10)
  })
  it('spendingNeeded closes a gap', () => {
    const target = equilibriumIncome(E) + 400
    const dG = spendingNeeded(E, target)
    expect(dG).toBeCloseTo(80, 10)
    expect(equilibriumIncome({ ...E, G: E.G + dG })).toBeCloseTo(target, 8)
  })
})
