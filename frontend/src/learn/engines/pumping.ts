// The pumping lemma for regular languages.
import { type DFA } from './automata'

export type Language = { name: string; alphabet: string[]; regular: boolean; test: (w: string) => boolean; note: string; example: (p: number) => string }

const count = (w: string, c: string) => [...w].filter((x) => x === c).length

export const LANGUAGES: Record<string, Language> = {
  anbn: {
    name: '{ aⁿbⁿ : n ≥ 0 }',
    alphabet: ['a', 'b'],
    regular: false,
    test: (w) => /^a*b*$/.test(w) && count(w, 'a') === count(w, 'b'),
    note: 'Not regular: a machine would have to count the a’s, and a DFA has only finitely many states.',
    example: (p) => 'a'.repeat(p) + 'b'.repeat(p),
  },
  equal: {
    name: '{ w : w has equally many a’s and b’s }',
    alphabet: ['a', 'b'],
    regular: false,
    test: (w) => count(w, 'a') === count(w, 'b'),
    note: 'Not regular. (Pump the a-block of aᵖbᵖ.)',
    example: (p) => 'a'.repeat(p) + 'b'.repeat(p),
  },
  palindrome: {
    name: '{ w : w is a palindrome }',
    alphabet: ['a', 'b'],
    regular: false,
    test: (w) => w === [...w].reverse().join(''),
    note: 'Not regular. Use w = aᵖbaᵖ: the pumped part lies inside the first block of a’s.',
    example: (p) => 'a'.repeat(p) + 'b' + 'a'.repeat(p),
  },
  squares: {
    name: '{ aⁿ : n is a perfect square }',
    alphabet: ['a'],
    regular: false,
    test: (w) => /^a*$/.test(w) && Number.isInteger(Math.sqrt(w.length)),
    note: 'Not regular: the gaps between squares keep growing, but pumping adds a fixed amount each time.',
    example: (p) => 'a'.repeat(p * p),
  },
  ww: {
    name: '{ ww : w ∈ {a,b}* }',
    alphabet: ['a', 'b'],
    regular: false,
    test: (w) => w.length % 2 === 0 && w.slice(0, w.length / 2) === w.slice(w.length / 2),
    note: 'Not regular. Take w = aᵖbaᵖb.',
    example: (p) => 'a'.repeat(p) + 'b' + 'a'.repeat(p) + 'b',
  },
  evenA: {
    name: '{ w : w has an even number of a’s }',
    alphabet: ['a', 'b'],
    regular: true,
    test: (w) => count(w, 'a') % 2 === 0,
    note: 'Regular (a 2-state DFA), so it can be pumped. The lemma never proves a language regular.',
    example: (p) => 'a'.repeat(2 * Math.ceil(p / 2)) + 'b'.repeat(p),
  },
  endsAb: {
    name: '{ w : w ends in ab }',
    alphabet: ['a', 'b'],
    regular: true,
    test: (w) => w.endsWith('ab'),
    note: 'Regular (3-state DFA), so some split always survives pumping.',
    example: (p) => 'b'.repeat(p) + 'ab',
  },
}

export type Split = { x: string; y: string; z: string }

/** Every split w = xyz with |xy| ≤ p and |y| ≥ 1. */
export function splits(w: string, p: number): Split[] {
  const out: Split[] = []
  for (let xy = 1; xy <= Math.min(p, w.length); xy++) for (let x = 0; x < xy; x++) out.push({ x: w.slice(0, x), y: w.slice(x, xy), z: w.slice(xy) })
  return out
}

export const pump = (s: Split, i: number) => s.x + s.y.repeat(i) + s.z

export type PumpRow = Split & { breakI: number | null; pumped: string | null }

/** For each legal split, the smallest i (0..maxI) for which xyⁱz leaves the language. */
export function pumpTable(lang: Language, w: string, p: number, maxI = 3): { rows: PumpRow[]; allBroken: boolean; inLanguage: boolean } {
  const rows: PumpRow[] = splits(w, p).map((s) => {
    for (let i = 0; i <= maxI; i++) if (!lang.test(pump(s, i))) return { ...s, breakI: i, pumped: pump(s, i) }
    return { ...s, breakI: null, pumped: null }
  })
  return { rows, allBroken: rows.length > 0 && rows.every((r) => r.breakI !== null), inLanguage: lang.test(w) }
}

/** The proof of the lemma, as code: a DFA with n states must repeat a state within its first n symbols. */
export function dfaPumping(d: DFA, w: string): (Split & { p: number }) | null {
  const p = d.states.length
  if (w.length < p) return null
  const seen = new Map<string, number>([[d.start, 0]])
  let q = d.start
  for (let i = 0; i < w.length; i++) {
    q = d.delta[q][w[i]]
    if (seen.has(q)) {
      const j = seen.get(q)!
      return { x: w.slice(0, j), y: w.slice(j, i + 1), z: w.slice(i + 1), p }
    }
    seen.set(q, i + 1)
  }
  return null
}
