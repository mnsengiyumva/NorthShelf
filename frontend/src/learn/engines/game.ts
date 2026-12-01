// Two-player games in normal form. payoffs[i][j] = [row player's payoff, column player's payoff].
export type Payoffs = [number, number][][]

export function bestResponseRow(g: Payoffs, j: number): number[] {
  const best = Math.max(...g.map((row) => row[j][0]))
  return g.map((row, i) => (row[j][0] === best ? i : -1)).filter((i) => i >= 0)
}
export function bestResponseCol(g: Payoffs, i: number): number[] {
  const best = Math.max(...g[i].map((c) => c[1]))
  return g[i].map((c, j) => (c[1] === best ? j : -1)).filter((j) => j >= 0)
}
/** All pure-strategy Nash equilibria: cells where each player is best-responding. */
export function pureNash(g: Payoffs): [number, number][] {
  const out: [number, number][] = []
  for (let i = 0; i < g.length; i++) for (let j = 0; j < g[0].length; j++) if (bestResponseRow(g, j).includes(i) && bestResponseCol(g, i).includes(j)) out.push([i, j])
  return out
}
/** Row strategy i is strictly dominated by k if k is better against every column. */
export const strictlyDominatedRows = (g: Payoffs) =>
  g.map((_, i) => i).filter((i) => g.some((_, k) => k !== i && g[k].every((c, j) => c[0] > g[i][j][0])))
export const strictlyDominatedCols = (g: Payoffs) =>
  g[0].map((_, j) => j).filter((j) => g[0].some((_, k) => k !== j && g.every((row) => row[k][1] > row[j][1])))

/** Mixed equilibrium of a 2x2 game with no pure equilibrium (or a coordination game). Returns p = P(row plays 0), q = P(col plays 0). */
export function mixed2x2(g: Payoffs): { p: number; q: number } | null {
  const [[a, b], [c, d]] = g
  const denomQ = a[0] - b[0] - c[0] + d[0]
  const denomP = a[1] - b[1] - c[1] + d[1]
  if (denomQ === 0 || denomP === 0) return null
  // q makes the row player indifferent: q a1 + (1-q) b1 = q c1 + (1-q) d1
  const q = (d[0] - b[0]) / denomQ
  // p makes the column player indifferent
  const p = (d[1] - c[1]) / denomP
  if (q <= 0 || q >= 1 || p <= 0 || p >= 1) return null
  return { p, q }
}
export function expectedRow(g: Payoffs, i: number, q: number) {
  return q * g[i][0][0] + (1 - q) * g[i][1][0]
}
export function expectedCol(g: Payoffs, j: number, p: number) {
  return p * g[0][j][1] + (1 - p) * g[1][j][1]
}
export const GAMES: Record<string, { name: string; rows: string[]; cols: string[]; g: Payoffs; note: string }> = {
  pd: { name: 'Prisoner’s dilemma', rows: ['Cooperate', 'Defect'], cols: ['Cooperate', 'Defect'], g: [[[3, 3], [0, 5]], [[5, 0], [1, 1]]], note: 'Defect is dominant for both, so the only equilibrium is (Defect, Defect), worse for both than mutual cooperation.' },
  coord: { name: 'Coordination (stag hunt)', rows: ['Stag', 'Hare'], cols: ['Stag', 'Hare'], g: [[[4, 4], [0, 3]], [[3, 0], [3, 3]]], note: 'Two pure equilibria (both stag, both hare) and one mixed. Which one is played depends on trust.' },
  pennies: { name: 'Matching pennies', rows: ['Heads', 'Tails'], cols: ['Heads', 'Tails'], g: [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]], note: 'No pure equilibrium: any predictable choice gets exploited. The only equilibrium is to randomise 50-50.' },
  chicken: { name: 'Chicken (hawk-dove)', rows: ['Swerve', 'Straight'], cols: ['Swerve', 'Straight'], g: [[[3, 3], [1, 4]], [[4, 1], [0, 0]]], note: 'Two pure equilibria where exactly one player backs down, plus a mixed one.' },
}
