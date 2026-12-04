// Finite automata: DFA, NFA and ε-NFA, the subset construction, product constructions and minimization.
export const EPS = 'ε'

export type DFA = {
  name?: string
  states: string[]
  alphabet: string[]
  start: string
  accept: string[]
  delta: Record<string, Record<string, string>>
}

export type NFA = {
  name?: string
  states: string[]
  alphabet: string[]
  start: string
  accept: string[]
  /** delta[state][symbol] -> states. The symbol EPS ('ε') marks an ε-move. */
  delta: Record<string, Record<string, string[]>>
}

/** All strings over `alphabet` with length 0..maxLen, shortest first. */
export function allStrings(alphabet: string[], maxLen: number): string[] {
  const out = ['']
  let layer = ['']
  for (let l = 1; l <= maxLen; l++) {
    layer = layer.flatMap((s) => alphabet.map((c) => s + c))
    out.push(...layer)
  }
  return out
}

// ----------------------------------------------------------------------------- DFA

export function dfaRun(d: DFA, w: string): { trace: string[]; accepted: boolean; invalid: string | null } {
  const trace = [d.start]
  let q = d.start
  for (const c of w) {
    if (!d.alphabet.includes(c)) return { trace, accepted: false, invalid: c }
    q = d.delta[q][c]
    trace.push(q)
  }
  return { trace, accepted: d.accept.includes(q), invalid: null }
}

export const dfaAccepts = (d: DFA, w: string) => dfaRun(d, w).accepted

export function complementDFA(d: DFA): DFA {
  return { ...d, name: `complement of ${d.name ?? 'DFA'}`, accept: d.states.filter((s) => !d.accept.includes(s)) }
}

/** Product automaton over a shared alphabet; `mode` decides which pairs accept. Only reachable pairs are kept. */
export function productDFA(a: DFA, b: DFA, mode: 'and' | 'or' | 'xor'): DFA {
  const name = (p: string, q: string) => `(${p},${q})`
  const states: string[] = []
  const delta: DFA['delta'] = {}
  const seen = new Set<string>()
  const queue: [string, string][] = [[a.start, b.start]]
  seen.add(name(a.start, b.start))
  while (queue.length) {
    const [p, q] = queue.shift()!
    const id = name(p, q)
    states.push(id)
    delta[id] = {}
    for (const c of a.alphabet) {
      const np = a.delta[p][c]
      const nq = b.delta[q][c]
      delta[id][c] = name(np, nq)
      if (!seen.has(name(np, nq))) {
        seen.add(name(np, nq))
        queue.push([np, nq])
      }
    }
  }
  // Recover each pair (p, q) from the BFS order instead of parsing names.
  const pairs: [string, string][] = []
  const seen2 = new Set<string>([name(a.start, b.start)])
  const q2: [string, string][] = [[a.start, b.start]]
  while (q2.length) {
    const [p, q] = q2.shift()!
    pairs.push([p, q])
    for (const c of a.alphabet) {
      const np = a.delta[p][c]
      const nq = b.delta[q][c]
      if (!seen2.has(name(np, nq))) {
        seen2.add(name(np, nq))
        q2.push([np, nq])
      }
    }
  }
  const ok = (p: string, q: string) => {
    const x = a.accept.includes(p)
    const y = b.accept.includes(q)
    return mode === 'and' ? x && y : mode === 'or' ? x || y : x !== y
  }
  return {
    name: `${a.name ?? 'A'} ${mode.toUpperCase()} ${b.name ?? 'B'}`,
    states,
    alphabet: a.alphabet,
    start: name(a.start, b.start),
    accept: pairs.filter(([p, q]) => ok(p, q)).map(([p, q]) => name(p, q)),
    delta,
  }
}

/** Shortest string accepted by exactly one of the two DFAs, or null when they accept the same language. */
export function shortestDistinguishing(a: DFA, b: DFA): string | null {
  const seen = new Set<string>([`${a.start}\u0000${b.start}`])
  const queue: { p: string; q: string; w: string }[] = [{ p: a.start, q: b.start, w: '' }]
  while (queue.length) {
    const { p, q, w } = queue.shift()!
    if (a.accept.includes(p) !== b.accept.includes(q)) return w
    for (const c of a.alphabet) {
      const np = a.delta[p][c]
      const nq = b.delta[q][c]
      const key = `${np}\u0000${nq}`
      if (!seen.has(key)) {
        seen.add(key)
        queue.push({ p: np, q: nq, w: w + c })
      }
    }
  }
  return null
}

export function reachable(d: DFA): string[] {
  const seen = [d.start]
  for (let i = 0; i < seen.length; i++) for (const c of d.alphabet) if (!seen.includes(d.delta[seen[i]][c])) seen.push(d.delta[seen[i]][c])
  return seen
}

export type Minimization = {
  dfa: DFA
  /** the reachable states, partitioned into classes of indistinguishable states */
  classes: string[][]
  unreachable: string[]
  /** table-filling: pairs marked at each round, with a string that tells them apart */
  rounds: { round: number; pairs: { p: string; q: string; witness: string }[] }[]
}

/** Table-filling (Myhill–Nerode) minimization. */
export function minimizeDFA(d: DFA): Minimization {
  const reach = reachable(d)
  const unreachable = d.states.filter((s) => !reach.includes(s))
  const key = (p: string, q: string) => (reach.indexOf(p) < reach.indexOf(q) ? `${p}\u0000${q}` : `${q}\u0000${p}`)
  const marked = new Map<string, string>()
  const rounds: Minimization['rounds'] = []
  const pairs: [string, string][] = []
  for (let i = 0; i < reach.length; i++) for (let j = i + 1; j < reach.length; j++) pairs.push([reach[i], reach[j]])

  const first: Minimization['rounds'][number]['pairs'] = []
  for (const [p, q] of pairs) {
    if (d.accept.includes(p) !== d.accept.includes(q)) {
      marked.set(key(p, q), '')
      first.push({ p, q, witness: '' })
    }
  }
  rounds.push({ round: 0, pairs: first })
  for (let r = 1; ; r++) {
    const added: Minimization['rounds'][number]['pairs'] = []
    const fresh: [string, string, string][] = []
    for (const [p, q] of pairs) {
      if (marked.has(key(p, q))) continue
      for (const c of d.alphabet) {
        const a = d.delta[p][c]
        const b = d.delta[q][c]
        if (a !== b && marked.has(key(a, b))) {
          fresh.push([p, q, c + marked.get(key(a, b))!])
          break
        }
      }
    }
    for (const [p, q, w] of fresh) {
      marked.set(key(p, q), w)
      added.push({ p, q, witness: w })
    }
    if (!added.length) break
    rounds.push({ round: r, pairs: added })
  }

  const classes: string[][] = []
  for (const s of reach) {
    const home = classes.find((cl) => !marked.has(key(cl[0], s)) && cl[0] !== s)
    if (home) home.push(s)
    else classes.push([s])
  }
  const nameOf = (cl: string[]) => (cl.length === 1 ? cl[0] : `{${cl.join(',')}}`)
  const classOf = (s: string) => classes.find((cl) => cl.includes(s))!
  const states = classes.map(nameOf)
  const delta: DFA['delta'] = {}
  for (const cl of classes) {
    delta[nameOf(cl)] = {}
    for (const c of d.alphabet) delta[nameOf(cl)][c] = nameOf(classOf(d.delta[cl[0]][c]))
  }
  return {
    dfa: {
      name: `minimal ${d.name ?? 'DFA'}`,
      states,
      alphabet: d.alphabet,
      start: nameOf(classOf(d.start)),
      accept: classes.filter((cl) => d.accept.includes(cl[0])).map(nameOf),
      delta,
    },
    classes,
    unreachable,
    rounds,
  }
}

// ----------------------------------------------------------------------------- NFA

export function epsClosure(n: NFA, set: string[]): string[] {
  const out = [...set]
  for (let i = 0; i < out.length; i++) for (const t of n.delta[out[i]]?.[EPS] ?? []) if (!out.includes(t)) out.push(t)
  return n.states.filter((s) => out.includes(s))
}

export function nfaMove(n: NFA, set: string[], c: string): string[] {
  const out = new Set<string>()
  for (const s of set) for (const t of n.delta[s]?.[c] ?? []) out.add(t)
  return n.states.filter((s) => out.has(s))
}

/** The set of NFA states we could be in after each symbol (the "frontier" a human tracks by hand). */
export function nfaRun(n: NFA, w: string): { steps: string[][]; accepted: boolean; invalid: string | null } {
  let cur = epsClosure(n, [n.start])
  const steps = [cur]
  for (const c of w) {
    if (!n.alphabet.includes(c)) return { steps, accepted: false, invalid: c }
    cur = epsClosure(n, nfaMove(n, cur, c))
    steps.push(cur)
  }
  return { steps, accepted: cur.some((s) => n.accept.includes(s)), invalid: null }
}

export const nfaAccepts = (n: NFA, w: string) => nfaRun(n, w).accepted

export const subsetName = (set: string[]) => (set.length ? `{${set.join(',')}}` : '∅')

/** Subset construction. Only reachable subsets are built, in breadth-first order. */
export function subsetConstruction(n: NFA): { dfa: DFA; subsets: Record<string, string[]>; order: string[] } {
  const start = epsClosure(n, [n.start])
  const subsets: Record<string, string[]> = { [subsetName(start)]: start }
  const order = [subsetName(start)]
  const delta: DFA['delta'] = {}
  for (let i = 0; i < order.length; i++) {
    const name = order[i]
    delta[name] = {}
    for (const c of n.alphabet) {
      const next = epsClosure(n, nfaMove(n, subsets[name], c))
      const nn = subsetName(next)
      if (!subsets[nn]) {
        subsets[nn] = next
        order.push(nn)
      }
      delta[name][c] = nn
    }
  }
  return {
    dfa: {
      name: `DFA of ${n.name ?? 'NFA'}`,
      states: order,
      alphabet: n.alphabet,
      start: order[0],
      accept: order.filter((nm) => subsets[nm].some((s) => n.accept.includes(s))),
      delta,
    },
    subsets,
    order,
  }
}

// ----------------------------------------------------------------------------- examples

const dfa = (name: string, alphabet: string[], start: string, accept: string[], table: Record<string, string[]>): DFA => ({
  name,
  states: Object.keys(table),
  alphabet,
  start,
  accept,
  delta: Object.fromEntries(Object.entries(table).map(([s, row]) => [s, Object.fromEntries(alphabet.map((c, i) => [c, row[i]]))])),
})

export const DFA_EXAMPLES: Record<string, { dfa: DFA; describe: string; test: (w: string) => boolean }> = {
  evenA: {
    dfa: dfa('even number of a’s', ['a', 'b'], 'e', ['e'], { e: ['o', 'e'], o: ['e', 'o'] }),
    describe: 'strings over {a, b} with an even number of a’s',
    test: (w) => [...w].filter((c) => c === 'a').length % 2 === 0,
  },
  endsAb: {
    dfa: dfa('ends in ab', ['a', 'b'], 's', ['ab'], { s: ['a', 's'], a: ['a', 'ab'], ab: ['a', 's'] }),
    describe: 'strings over {a, b} that end in ab',
    test: (w) => w.endsWith('ab'),
  },
  noAA: {
    dfa: dfa('no two a’s in a row', ['a', 'b'], 'ok', ['ok', 'a1'], { ok: ['a1', 'ok'], a1: ['dead', 'ok'], dead: ['dead', 'dead'] }),
    describe: 'strings over {a, b} that never contain aa',
    test: (w) => !w.includes('aa'),
  },
  div3: {
    dfa: dfa('binary multiple of 3', ['0', '1'], 'r0', ['r0'], { r0: ['r0', 'r1'], r1: ['r2', 'r0'], r2: ['r1', 'r2'] }),
    describe: 'binary numbers divisible by 3 (the empty string counts as 0)',
    test: (w) => (w === '' ? 0 : parseInt(w, 2)) % 3 === 0,
  },
}

/** A deliberately wasteful DFA for "ends in ab": it remembers the last two symbols (7 states, 3 are needed). */
export const LAST_TWO: DFA = (() => {
  const states = ['ε', 'a', 'b', 'aa', 'ab', 'ba', 'bb']
  const delta: DFA['delta'] = {}
  for (const s of states) {
    const history = s === 'ε' ? '' : s
    delta[s] = {}
    for (const c of ['a', 'b']) {
      const h = (history + c).slice(-2)
      delta[s][c] = h
    }
  }
  return { name: 'last-two-symbols DFA for “ends in ab”', states, alphabet: ['a', 'b'], start: 'ε', accept: ['ab'], delta }
})()

/** Counts 1s modulo 4 and accepts when the count is even: only 2 states are really needed. Also has an unreachable state. */
export const MOD4: DFA = dfa('1s counted mod 4, accept even', ['0', '1'], 'm0', ['m0', 'm2'], {
  m0: ['m0', 'm1'],
  m1: ['m1', 'm2'],
  m2: ['m2', 'm3'],
  m3: ['m3', 'm0'],
  x: ['x', 'm0'],
})

const nfa = (name: string, alphabet: string[], start: string, accept: string[], table: Record<string, Record<string, string[]>>): NFA => ({
  name,
  states: Object.keys(table),
  alphabet,
  start,
  accept,
  delta: table,
})

export const NFA_EXAMPLES: Record<string, { nfa: NFA; describe: string; test: (w: string) => boolean }> = {
  endsAb: {
    nfa: nfa('guess the final ab', ['a', 'b'], 'q0', ['q2'], { q0: { a: ['q0', 'q1'], b: ['q0'] }, q1: { b: ['q2'] }, q2: {} }),
    describe: 'strings over {a, b} that end in ab. State q0 loops; the NFA “guesses” when the last two symbols begin.',
    test: (w) => w.endsWith('ab'),
  },
  third1: {
    nfa: nfa('third symbol from the end is 1', ['0', '1'], 'q0', ['q3'], {
      q0: { '0': ['q0'], '1': ['q0', 'q1'] },
      q1: { '0': ['q2'], '1': ['q2'] },
      q2: { '0': ['q3'], '1': ['q3'] },
      q3: {},
    }),
    describe: 'binary strings whose third symbol from the end is 1. The NFA has 4 states; any DFA needs 8.',
    test: (w) => w.length >= 3 && w[w.length - 3] === '1',
  },
  epsilon: {
    nfa: nfa('a* then b* then c* (with ε-moves)', ['a', 'b', 'c'], 'p', ['r'], {
      p: { a: ['p'], [EPS]: ['q'] },
      q: { b: ['q'], [EPS]: ['r'] },
      r: { c: ['r'] },
    }),
    describe: 'strings of the form a*b*c*: any number of a’s, then b’s, then c’s. The ε-moves let the machine “move on” for free.',
    test: (w) => /^a*b*c*$/.test(w),
  },
  abOrAbb: {
    nfa: nfa('contains ab or ends in a (ε)', ['a', 'b'], 's', ['t', 'u'], {
      s: { a: ['s'], b: ['s'], [EPS]: ['x', 'y'] },
      x: { a: ['x1'] },
      x1: { b: ['t'] },
      y: { a: ['u'] },
      t: { a: ['t'], b: ['t'] },
      u: {},
    }),
    describe: 'an ε-NFA that starts two “threads”: one looks for ab somewhere (then accepts everything after), the other waits for a final a. Note the second thread must be at the very end.',
    test: (w) => w.includes('ab') || w.endsWith('a'),
  },
}
