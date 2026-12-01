import { describe, expect, it } from 'vitest'
import { demandIntegral, equilibrium, areaUnderSupply } from './market'
import { withTax, withTaxOnBuyers, revenueMaxTax } from './taxes'

const M = { a: 100, b: 2, c: 10, d: 1 }

describe('taxes', () => {
  it('the wedge between buyer and seller prices equals the tax', () => {
    const r = withTax(M, 6)
    expect(r.Pc - r.Pp).toBeCloseTo(6, 12)
  })
  it('the market clears at the new quantity', () => {
    const r = withTax(M, 6)
    expect(M.a - M.b * r.Pc).toBeCloseTo(M.c + M.d * r.Pp, 10)
  })
  it('incidence shares add to 1 and follow slopes: the less elastic side pays more', () => {
    const r = withTax(M, 6)
    expect(r.buyerShare + r.sellerShare).toBeCloseTo(1, 12)
    // buyer share = d/(b+d), seller share = b/(b+d)
    expect(r.buyerShare).toBeCloseTo(1 / 3, 12)
    expect(r.sellerShare).toBeCloseTo(2 / 3, 12)
  })
  it('who legally pays the tax does not matter', () => {
    const s = withTax(M, 6)
    const b = withTaxOnBuyers(M, 6)
    expect(b.Pc).toBeCloseTo(s.Pc, 12)
    expect(b.Pp).toBeCloseTo(s.Pp, 12)
    expect(b.Q).toBeCloseTo(s.Q, 12)
  })
  it('deadweight loss equals the lost total surplus minus tax revenue (checked by integration)', () => {
    const t = 9
    const r = withTax(M, t)
    const e = equilibrium(M)
    const totalBefore = demandIntegral(M, e.Q) - areaUnderSupply(M, e.Q)
    const totalAfter = demandIntegral(M, r.Q) - areaUnderSupply(M, r.Q)
    expect(totalBefore - totalAfter).toBeCloseTo(r.dwl + 0, 8)
    // consumer + producer surplus + revenue + dwl = original total surplus
    expect(r.csAfter + r.psAfter + r.revenue + r.dwl).toBeCloseTo(r.csBefore + r.psBefore, 8)
  })
  it('deadweight loss grows with the square of the tax', () => {
    const d1 = withTax(M, 3).dwl
    const d2 = withTax(M, 6).dwl
    expect(d2 / d1).toBeCloseTo(4, 10)
  })
  it('revenue rises then falls: the Laffer-type curve peaks at the tax found by the closed form', () => {
    const star = revenueMaxTax(M)
    const rev = (t: number) => withTax(M, t).revenue
    for (const t of [star * 0.5, star * 0.9, star * 1.1, star * 1.5]) expect(rev(t)).toBeLessThan(rev(star))
  })
  it('zero tax gives the equilibrium and zero loss', () => {
    const r = withTax(M, 0)
    const e = equilibrium(M)
    expect(r.Q).toBeCloseTo(e.Q, 12)
    expect(r.dwl).toBe(0)
  })
})
