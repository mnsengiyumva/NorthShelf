// g(x) = a f(b (x - h)) + k for a family of parent functions.
export interface Parent {
  id: string
  label: string
  f: (x: number) => number
  /** characteristic points on the parent graph */
  points: [number, number][]
  domain: [number, number]
  yRange: [number, number]
}

export const PARENTS: Parent[] = [
  { id: 'square', label: 'x²', f: (x) => x * x, points: [[-2, 4], [-1, 1], [0, 0], [1, 1], [2, 4]], domain: [-6, 6], yRange: [-6, 10] },
  { id: 'abs', label: '|x|', f: Math.abs, points: [[-2, 2], [-1, 1], [0, 0], [1, 1], [2, 2]], domain: [-6, 6], yRange: [-6, 10] },
  { id: 'sqrt', label: '√x', f: (x) => (x < 0 ? NaN : Math.sqrt(x)), points: [[0, 0], [1, 1], [4, 2], [9, 3]], domain: [-6, 12], yRange: [-6, 8] },
  { id: 'cube', label: 'x³', f: (x) => x * x * x, points: [[-2, -8], [-1, -1], [0, 0], [1, 1], [2, 8]], domain: [-4, 4], yRange: [-10, 10] },
  { id: 'recip', label: '1/x', f: (x) => (x === 0 ? NaN : 1 / x), points: [[-2, -0.5], [-1, -1], [1, 1], [2, 0.5]], domain: [-6, 6], yRange: [-6, 6] },
]

export interface Tr {
  a: number // vertical stretch / reflection in the x-axis
  b: number // horizontal compression / reflection in the y-axis
  h: number // horizontal shift
  k: number // vertical shift
}

export const apply = (p: Parent, t: Tr) => (x: number) => t.a * p.f(t.b * (x - t.h)) + t.k

/** Where a parent point (x, y) lands: (x / b + h, a y + k). */
export const mapPoint = ([x, y]: [number, number], t: Tr): [number, number] => [x / t.b + t.h, t.a * y + t.k]

export interface Step {
  title: string
  tr: Tr
  text: string
}

/** The order that always works: horizontal changes (inside), then vertical changes (outside). */
export function stepsFor(t: Tr): Step[] {
  const steps: Step[] = []
  let cur: Tr = { a: 1, b: 1, h: 0, k: 0 }
  if (t.b !== 1) {
    cur = { ...cur, b: t.b }
    const abs = Math.abs(t.b)
    const parts: string[] = []
    if (abs !== 1) parts.push(abs > 1 ? `compress horizontally by a factor of ${abs}` : `stretch horizontally by a factor of ${+(1 / abs).toFixed(3)}`)
    if (t.b < 0) parts.push('reflect in the y-axis')
    steps.push({ title: 'Inside: b', tr: cur, text: `Every x-coordinate is divided by b = ${t.b}: ${parts.join(' and ')}.` })
  }
  if (t.h !== 0) {
    cur = { ...cur, h: t.h }
    steps.push({ title: 'Inside: h', tr: cur, text: `Shift ${Math.abs(t.h)} unit${Math.abs(t.h) === 1 ? '' : 's'} ${t.h > 0 ? 'right' : 'left'}. The sign is the opposite of what you see in (x − h).` })
  }
  if (t.a !== 1) {
    cur = { ...cur, a: t.a }
    const abs = Math.abs(t.a)
    const parts: string[] = []
    if (abs !== 1) parts.push(abs > 1 ? `stretch vertically by a factor of ${abs}` : `compress vertically by a factor of ${+(1 / abs).toFixed(3)}`)
    if (t.a < 0) parts.push('reflect in the x-axis')
    steps.push({ title: 'Outside: a', tr: cur, text: `Every y-coordinate is multiplied by a = ${t.a}: ${parts.join(' and ')}.` })
  }
  if (t.k !== 0) {
    cur = { ...cur, k: t.k }
    steps.push({ title: 'Outside: k', tr: cur, text: `Shift ${Math.abs(t.k)} unit${Math.abs(t.k) === 1 ? '' : 's'} ${t.k > 0 ? 'up' : 'down'}.` })
  }
  return steps
}

/** Range of g, from the parent: returns a short description. */
export function rangeText(p: Parent, t: Tr): string {
  switch (p.id) {
    case 'square':
    case 'abs':
      return t.a > 0 ? `y ≥ ${t.k}` : `y ≤ ${t.k}`
    case 'sqrt':
      return t.a > 0 ? `y ≥ ${t.k}` : `y ≤ ${t.k}`
    case 'cube':
      return 'all real numbers'
    case 'recip':
      return `y ≠ ${t.k}`
  }
  return ''
}

export function domainText(p: Parent, t: Tr): string {
  switch (p.id) {
    case 'sqrt':
      return t.b > 0 ? `x ≥ ${t.h}` : `x ≤ ${t.h}`
    case 'recip':
      return `x ≠ ${t.h}`
    default:
      return 'all real numbers'
  }
}
