// Quadratic functions f(x) = a x^2 + b x + c, in standard, vertex and factored form.
export interface Quad {
  a: number
  b: number
  c: number
}

export const evalQ = ({ a, b, c }: Quad, x: number) => (a * x + b) * x + c
export const discriminant = ({ a, b, c }: Quad) => b * b - 4 * a * c

/** Real roots in increasing order (one entry for a double root, none if there are none). */
export function realRoots(q: Quad): number[] {
  const d = discriminant(q)
  if (d < 0) return []
  if (d === 0) return [-q.b / (2 * q.a)]
  // Numerically stable form: avoids cancellation when b^2 >> 4ac.
  const s = Math.sqrt(d)
  const t = -0.5 * (q.b + Math.sign(q.b || 1) * s)
  const r1 = t / q.a
  const r2 = q.c / t
  return [r1, r2].sort((u, v) => u - v)
}

export function vertex(q: Quad): { h: number; k: number } {
  const h = -q.b / (2 * q.a)
  return { h, k: evalQ(q, h) }
}

/** a(x - h)^2 + k. */
export function vertexForm(q: Quad) {
  const { h, k } = vertex(q)
  return { a: q.a, h, k }
}

export function fromRoots(a: number, r1: number, r2: number): Quad {
  return { a, b: -a * (r1 + r2), c: a * r1 * r2 }
}

export function fromVertex(a: number, h: number, k: number): Quad {
  return { a, b: -2 * a * h, c: a * h * h + k }
}

/**
 * Factoring a x^2 + b x + c with integer coefficients by "decomposition":
 * find integers m, n with m*n = a*c and m + n = b. Returns null when there is none,
 * which means the quadratic does not factor over the integers.
 */
export function findFactorPair(a: number, b: number, c: number): [number, number] | null {
  if (![a, b, c].every(Number.isInteger) || a === 0) return null
  const ac = a * c
  if (ac === 0) return b === 0 ? [0, 0] : [0, b]
  const lim = Math.abs(ac)
  for (let m = -lim; m <= lim; m++) {
    if (m === 0 || ac % m !== 0) continue
    const n = ac / m
    if (m + n === b) return m <= n ? [m, n] : [n, m]
  }
  return null
}

/** Factored form (p x + q)(r x + s) with integers (p, r > 0), or null. */
export function factorInts(a: number, b: number, c: number): { p: number; q: number; r: number; s: number } | null {
  if (!findFactorPair(a, b, c) || a <= 0) return null
  if (c === 0) return { p: 1, q: 0, r: a, s: b } // x (a x + b)
  for (let p = 1; p <= a; p++) {
    if (a % p) continue
    const r = a / p
    const lim = Math.abs(c)
    for (let q = -lim; q <= lim; q++) {
      if (q === 0 ? c !== 0 : c % q !== 0) continue
      const s = q === 0 ? 0 : c / q
      if (p * s + q * r === b) return { p, q, r, s }
    }
  }
  return null
}

export function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}

export type RootKind = 'two' | 'one' | 'none'
export const rootKind = (q: Quad): RootKind => {
  const d = discriminant(q)
  return d > 0 ? 'two' : d === 0 ? 'one' : 'none'
}

/**
 * Factoring by grouping after splitting the middle term:
 * a x^2 + m x + n x + c = g1 x (p x + q) + k (p x + q) = (p x + q)(g1 x + k).
 */
export function grouping(a: number, b: number, c: number) {
  const pair = findFactorPair(a, b, c)
  if (!pair || pair[0] === 0 || pair[1] === 0 || a <= 0) return null
  for (const [m, n] of [[pair[0], pair[1]], [pair[1], pair[0]]] as [number, number][]) {
    const g1 = gcd(a, m)
    const p = a / g1
    const q = m / g1
    if (n % p === 0) {
      const k = n / p
      if (k * q === c) return { m, n, g1, p, q, k }
    }
  }
  return null
}
