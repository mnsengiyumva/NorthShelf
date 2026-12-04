// Pushdown automata, and the CFG → PDA construction.
import { type Grammar, isNT, nullableSet } from './cfg'

export type PdaRule = { from: string; read: string; pop: string; to: string; push: string }
/** read/pop use 'ε' for "nothing". `push` is a string whose FIRST character becomes the new top of the stack ('' pushes nothing). */
export type PDA = {
  name: string
  states: string[]
  alphabet: string[]
  start: string
  accept: string[]
  initial: string
  mode: 'final' | 'empty'
  rules: PdaRule[]
  /** Stack symbols that can vanish without reading input. When given, configurations whose stack needs more input than remains are pruned. */
  nullable?: string[]
}

export type PdaConfig = { state: string; pos: number; stack: string; via: PdaRule | null }

export type PdaResult = { accepted: boolean; trace: PdaConfig[] | null; explored: number; truncated: boolean }

/** Breadth-first search over configurations (state, input position, stack). Returns a shortest accepting computation. */
export function pdaRun(p: PDA, w: string, opts: { maxStack?: number; maxConfigs?: number } = {}): PdaResult {
  const maxStack = opts.maxStack ?? 3 * w.length + 8
  const maxConfigs = opts.maxConfigs ?? 60000
  const key = (c: { state: string; pos: number; stack: string }) => `${c.state}\u0000${c.pos}\u0000${c.stack}`
  const startC: PdaConfig = { state: p.start, pos: 0, stack: p.initial, via: null }
  const parent = new Map<string, PdaConfig | null>([[key(startC), null]])
  const queue: PdaConfig[] = [startC]
  let truncated = false
  const done = (c: PdaConfig) => c.pos === w.length && (p.mode === 'final' ? p.accept.includes(c.state) : c.stack === '')
  for (let qi = 0; qi < queue.length; qi++) {
    const c = queue[qi]
    if (done(c)) {
      const trace: PdaConfig[] = []
      for (let x: PdaConfig | null = c; x; x = parent.get(key(x)) ?? null) trace.unshift(x)
      return { accepted: true, trace, explored: queue.length, truncated }
    }
    if (queue.length > maxConfigs) {
      truncated = true
      break
    }
    for (const r of p.rules) {
      if (r.from !== c.state) continue
      if (r.read !== 'ε' && w[c.pos] !== r.read) continue
      if (r.pop !== 'ε' && c.stack[0] !== r.pop) continue
      const stack = r.push + (r.pop === 'ε' ? c.stack : c.stack.slice(1))
      if (p.nullable && [...stack].filter((x) => !p.nullable!.includes(x)).length > w.length - (c.pos + (r.read === 'ε' ? 0 : 1))) continue
      if (stack.length > maxStack) {
        truncated = true
        continue
      }
      const n: PdaConfig = { state: r.to, pos: c.pos + (r.read === 'ε' ? 0 : 1), stack, via: r }
      if (!parent.has(key(n))) {
        parent.set(key(n), c)
        queue.push(n)
      }
    }
  }
  return { accepted: false, trace: null, explored: queue.length, truncated }
}

export const pdaAccepts = (p: PDA, w: string) => pdaRun(p, w).accepted

export const ruleLabel = (r: PdaRule) => `${r.read}, ${r.pop} → ${r.push === '' ? 'ε' : r.push}`

/** The standard construction: one state, the stack holds a leftmost sentential form, accept by empty stack. */
export function cfgToPda(g: Grammar): PDA {
  const rules: PdaRule[] = []
  const terminals = new Set<string>()
  for (const a of g.order) {
    for (const rhs of g.rules[a]) {
      rules.push({ from: 'q', read: 'ε', pop: a, to: 'q', push: rhs.join('') })
      for (const s of rhs) if (!isNT(s)) terminals.add(s)
    }
  }
  for (const t of terminals) rules.push({ from: 'q', read: t, pop: t, to: 'q', push: '' })
  return { name: 'PDA from the grammar', states: ['q'], alphabet: [...terminals], start: 'q', accept: [], initial: g.start, mode: 'empty', rules, nullable: [...nullableSet(g)] }
}

const R = (from: string, read: string, pop: string, to: string, push: string): PdaRule => ({ from, read, pop, to, push })

export const PDA_EXAMPLES: Record<string, { pda: PDA; test: (w: string) => boolean; describe: string; alphabet: string[] }> = {
  anbn: {
    alphabet: ['a', 'b'],
    describe: 'aⁿbⁿ: push an A for every a, pop one for every b.',
    test: (w) => /^a*b*$/.test(w) && [...w].filter((c) => c === 'a').length === [...w].filter((c) => c === 'b').length,
    pda: {
      name: 'aⁿbⁿ',
      states: ['q0', 'q1', 'q2'],
      alphabet: ['a', 'b'],
      start: 'q0',
      accept: ['q2'],
      initial: 'Z',
      mode: 'final',
      rules: [
        R('q0', 'a', 'Z', 'q0', 'AZ'),
        R('q0', 'a', 'A', 'q0', 'AA'),
        R('q0', 'b', 'A', 'q1', ''),
        R('q1', 'b', 'A', 'q1', ''),
        R('q0', 'ε', 'Z', 'q2', 'Z'),
        R('q1', 'ε', 'Z', 'q2', 'Z'),
      ],
    },
  },
  palindrome: {
    alphabet: ['a', 'b'],
    describe: 'Even-length palindromes wwᴿ: push the first half, guess the middle, then match the second half.',
    test: (w) => w.length % 2 === 0 && w === [...w].reverse().join(''),
    pda: {
      name: 'wwᴿ',
      states: ['q0', 'q1', 'q2'],
      alphabet: ['a', 'b'],
      start: 'q0',
      accept: ['q2'],
      initial: 'Z',
      mode: 'final',
      rules: [
        ...['a', 'b'].flatMap((c) => ['Z', 'a', 'b'].map((top) => R('q0', c, top, 'q0', c + (top === 'Z' ? 'Z' : top)))),
        ...['Z', 'a', 'b'].map((top) => R('q0', 'ε', top, 'q1', top)),
        R('q1', 'a', 'a', 'q1', ''),
        R('q1', 'b', 'b', 'q1', ''),
        R('q1', 'ε', 'Z', 'q2', 'Z'),
      ],
    },
  },
  parens: {
    alphabet: ['(', ')'],
    describe: 'Balanced parentheses: push for ( and pop for ).',
    test: (w) => {
      let d = 0
      for (const c of w) {
        d += c === '(' ? 1 : -1
        if (d < 0) return false
      }
      return d === 0
    },
    pda: {
      name: 'balanced parentheses',
      states: ['q0', 'q1'],
      alphabet: ['(', ')'],
      start: 'q0',
      accept: ['q1'],
      initial: 'Z',
      mode: 'final',
      rules: [R('q0', '(', 'Z', 'q0', '(Z'), R('q0', '(', '(', 'q0', '(('), R('q0', ')', '(', 'q0', ''), R('q0', 'ε', 'Z', 'q1', 'Z')],
    },
  },
  equal: {
    alphabet: ['a', 'b'],
    describe: 'Equally many a’s and b’s, in any order: the stack holds the current surplus.',
    test: (w) => [...w].filter((c) => c === 'a').length === [...w].filter((c) => c === 'b').length,
    pda: {
      name: 'equal a’s and b’s',
      states: ['q0', 'q1'],
      alphabet: ['a', 'b'],
      start: 'q0',
      accept: ['q1'],
      initial: 'Z',
      mode: 'final',
      rules: [
        R('q0', 'a', 'Z', 'q0', 'AZ'),
        R('q0', 'a', 'A', 'q0', 'AA'),
        R('q0', 'a', 'B', 'q0', ''),
        R('q0', 'b', 'Z', 'q0', 'BZ'),
        R('q0', 'b', 'B', 'q0', 'BB'),
        R('q0', 'b', 'A', 'q0', ''),
        R('q0', 'ε', 'Z', 'q1', 'Z'),
      ],
    },
  },
}
