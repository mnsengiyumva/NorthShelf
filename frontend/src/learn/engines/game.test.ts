import { describe, expect, it } from 'vitest'
import { expectedCol, expectedRow, GAMES, mixed2x2, pureNash, strictlyDominatedCols, strictlyDominatedRows } from './game'

describe('game theory', () => {
  it('prisoner’s dilemma: defect is dominant and (D, D) is the only equilibrium', () => {
    const g = GAMES.pd.g
    expect(strictlyDominatedRows(g)).toEqual([0])
    expect(strictlyDominatedCols(g)).toEqual([0])
    expect(pureNash(g)).toEqual([[1, 1]])
  })
  it('stag hunt has two pure equilibria and a mixed one', () => {
    const g = GAMES.coord.g
    expect(pureNash(g)).toEqual([[0, 0], [1, 1]])
    const m = mixed2x2(g)!
    expect(m.p).toBeCloseTo(0.75, 12)
    expect(m.q).toBeCloseTo(0.75, 12)
  })
  it('matching pennies has no pure equilibrium and mixes 50-50', () => {
    const g = GAMES.pennies.g
    expect(pureNash(g)).toEqual([])
    expect(mixed2x2(g)).toEqual({ p: 0.5, q: 0.5 })
  })
  it('in the mixed equilibrium each player is indifferent between their own strategies', () => {
    for (const k of ['coord', 'pennies', 'chicken']) {
      const g = GAMES[k].g
      const m = mixed2x2(g)!
      expect(expectedRow(g, 0, m.q)).toBeCloseTo(expectedRow(g, 1, m.q), 10)
      expect(expectedCol(g, 0, m.p)).toBeCloseTo(expectedCol(g, 1, m.p), 10)
    }
  })
  it('chicken has two pure equilibria where one swerves', () => {
    expect(pureNash(GAMES.chicken.g)).toEqual([[0, 1], [1, 0]])
  })
  it('a pure-equilibrium game with a dominant strategy has no valid interior mix', () => {
    expect(mixed2x2(GAMES.pd.g)).toBeNull()
  })
  it('every pure Nash cell survives a brute-force check of unilateral deviations', () => {
    for (const k of Object.keys(GAMES)) {
      const g = GAMES[k].g
      for (const [i, j] of pureNash(g)) {
        for (let r = 0; r < 2; r++) expect(g[r][j][0]).toBeLessThanOrEqual(g[i][j][0])
        for (let c = 0; c < 2; c++) expect(g[i][c][1]).toBeLessThanOrEqual(g[i][j][1])
      }
    }
  })
})
