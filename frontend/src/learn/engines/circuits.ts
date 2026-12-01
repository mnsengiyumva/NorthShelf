// Series-parallel resistor circuits with a single voltage source.
export type Node =
  | { type: 'R'; id: string; ohms: number }
  | { type: 'S'; children: Node[] }
  | { type: 'P'; children: Node[] }

export const R = (id: string, ohms: number): Node => ({ type: 'R', id, ohms })
export const series = (...children: Node[]): Node => ({ type: 'S', children })
export const parallel = (...children: Node[]): Node => ({ type: 'P', children })

export function resistance(n: Node): number {
  if (n.type === 'R') return n.ohms
  if (n.type === 'S') return n.children.reduce((s, c) => s + resistance(c), 0)
  return 1 / n.children.reduce((s, c) => s + 1 / resistance(c), 0)
}

export interface ResistorResult {
  id: string
  ohms: number
  current: number
  voltage: number
  power: number
}

/** Voltage `v` is applied across the whole node; return the current, voltage and power of every resistor. */
export function solve(n: Node, v: number): ResistorResult[] {
  if (n.type === 'R') {
    const current = v / n.ohms
    return [{ id: n.id, ohms: n.ohms, current, voltage: v, power: v * current }]
  }
  if (n.type === 'P') return n.children.flatMap((c) => solve(c, v))
  // series: the same current flows through every child, voltage divides in proportion to resistance
  const i = v / resistance(n)
  return n.children.flatMap((c) => solve(c, i * resistance(c)))
}

export const totalCurrent = (n: Node, v: number) => v / resistance(n)
export const totalPower = (n: Node, v: number) => (v * v) / resistance(n)

export const PRESETS: { id: string; label: string; note: string; make: () => Node }[] = [
  { id: 'series', label: 'Three in series', note: 'One path: the same current through each, and the voltages add up to the source.', make: () => series(R('R1', 10), R('R2', 20), R('R3', 30)) },
  { id: 'parallel', label: 'Three in parallel', note: 'Branches: the same voltage across each, and the currents add up to the total.', make: () => parallel(R('R1', 10), R('R2', 20), R('R3', 30)) },
  { id: 'mixed', label: 'Mixed', note: 'R1 in series with a parallel pair (R2, R3). Work from the inside out.', make: () => series(R('R1', 10), parallel(R('R2', 20), R('R3', 30))) },
]
