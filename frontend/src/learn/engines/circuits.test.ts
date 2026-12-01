import { describe, expect, it } from 'vitest'
import { parallel, PRESETS, R, resistance, series, solve, totalCurrent, totalPower, type Node } from './circuits'

const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

function randomNet(r: () => number, depth: number, counter = { n: 0 }): Node {
  if (depth === 0 || r() < 0.3) return R('R' + counter.n++, Math.round(1 + r() * 99))
  const k = 2 + Math.floor(r() * 2)
  const kids = Array.from({ length: k }, () => randomNet(r, depth - 1, counter))
  return r() < 0.5 ? series(...kids) : parallel(...kids)
}

/** Independent solver: nodal analysis with Gaussian elimination on the explicit wiring graph. */
function nodal(net: Node, V: number) {
  const edges: { id: string; a: number; b: number; ohms: number }[] = []
  let nodes = 2 // 0 = top of the source, 1 = ground
  const build = (n: Node, a: number, b: number) => {
    if (n.type === 'R') edges.push({ id: n.id, a, b, ohms: n.ohms })
    else if (n.type === 'P') n.children.forEach((c) => build(c, a, b))
    else {
      let prev = a
      n.children.forEach((c, i) => {
        const next = i === n.children.length - 1 ? b : nodes++
        build(c, prev, next)
        prev = next
      })
    }
  }
  build(net, 0, 1)
  const free = Array.from({ length: nodes - 2 }, (_, i) => i + 2)
  const idx = new Map(free.map((n, i) => [n, i]))
  const m = free.length
  const A = Array.from({ length: m }, () => new Array(m + 1).fill(0))
  const volt = (n: number) => (n === 0 ? V : 0)
  for (const e of edges) {
    const g = 1 / e.ohms
    for (const [p, q] of [[e.a, e.b], [e.b, e.a]]) {
      if (!idx.has(p)) continue
      const row = idx.get(p)!
      A[row][row] += g
      if (idx.has(q)) A[row][idx.get(q)!] -= g
      else A[row][m] += g * volt(q)
    }
  }
  for (let c = 0; c < m; c++) {
    let piv = c
    for (let r = c + 1; r < m; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r
    ;[A[c], A[piv]] = [A[piv], A[c]]
    for (let r = 0; r < m; r++) {
      if (r === c) continue
      const f = A[r][c] / A[c][c]
      for (let k = c; k <= m; k++) A[r][k] -= f * A[c][k]
    }
  }
  const vv = new Map<number, number>([[0, V], [1, 0]])
  free.forEach((n, i) => vv.set(n, A[i][m] / A[i][i]))
  return edges.map((e) => ({ id: e.id, current: (vv.get(e.a)! - vv.get(e.b)!) / e.ohms }))
}

describe('resistor circuits', () => {
  it('equivalent resistance rules', () => {
    expect(resistance(series(R('a', 10), R('b', 20)))).toBeCloseTo(30, 12)
    expect(resistance(parallel(R('a', 10), R('b', 10)))).toBeCloseTo(5, 12)
    expect(resistance(parallel(R('a', 6), R('b', 3)))).toBeCloseTo(2, 12)
    expect(resistance(PRESETS[2].make())).toBeCloseTo(10 + 12, 12)
  })
  it('every resistor current matches independent nodal analysis on random circuits', () => {
    const r = rnd(21)
    for (let i = 0; i < 300; i++) {
      const net = randomNet(r, 3)
      const V = 1 + r() * 24
      const mine = solve(net, V)
      const ref = nodal(net, V)
      expect(mine.length).toBe(ref.length)
      for (const m of mine) expect(m.current).toBeCloseTo(ref.find((x) => x.id === m.id)!.current, 8)
    }
  })
  it('conservation: power delivered = power dissipated, and total current = V/Req', () => {
    const r = rnd(4)
    for (let i = 0; i < 200; i++) {
      const net = randomNet(r, 3)
      const V = 12
      const res = solve(net, V)
      expect(res.reduce((s, x) => s + x.power, 0)).toBeCloseTo(totalPower(net, V), 8)
      expect(totalPower(net, V)).toBeCloseTo(V * totalCurrent(net, V), 8)
      for (const x of res) expect(x.voltage).toBeCloseTo(x.current * x.ohms, 9)
    }
  })
  it('series: same current, voltages add to V. Parallel: same voltage, currents add to total', () => {
    const s = solve(series(R('a', 10), R('b', 20), R('c', 30)), 12)
    expect(new Set(s.map((x) => +x.current.toFixed(9))).size).toBe(1)
    expect(s.reduce((t, x) => t + x.voltage, 0)).toBeCloseTo(12, 12)
    const p = solve(parallel(R('a', 10), R('b', 20), R('c', 30)), 12)
    expect(new Set(p.map((x) => x.voltage)).size).toBe(1)
    expect(p.reduce((t, x) => t + x.current, 0)).toBeCloseTo(totalCurrent(parallel(R('a', 10), R('b', 20), R('c', 30)), 12), 12)
  })
  it('adding a resistor in parallel lowers the total resistance; in series raises it', () => {
    const base = R('a', 10)
    expect(resistance(parallel(base, R('b', 1000)))).toBeLessThan(10)
    expect(resistance(series(base, R('b', 0.5)))).toBeGreaterThan(10)
  })
})
