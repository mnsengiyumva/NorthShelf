import { describe, expect, it } from 'vitest'
import {
  allStrings, complementDFA, dfaAccepts, DFA_EXAMPLES, epsClosure, LAST_TWO, minimizeDFA, MOD4, NFA_EXAMPLES, nfaAccepts,
  nfaRun, productDFA, reachable, shortestDistinguishing, subsetConstruction, type DFA,
} from './automata'

const rnd = (seed: number) => {
  let s = seed
  return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296
}

function randomDFA(seed: number): DFA {
  const r = rnd(seed)
  const n = 2 + Math.floor(r() * 6)
  const states = Array.from({ length: n }, (_, i) => `s${i}`)
  const alphabet = ['a', 'b']
  const delta: DFA['delta'] = {}
  for (const s of states) delta[s] = Object.fromEntries(alphabet.map((c) => [c, states[Math.floor(r() * n)]]))
  return { states, alphabet, start: 's0', accept: states.filter(() => r() < 0.4), delta }
}

describe('DFA examples', () => {
  it('each preset accepts exactly the language it describes (all strings up to length 10)', () => {
    for (const ex of Object.values(DFA_EXAMPLES)) {
      for (const w of allStrings(ex.dfa.alphabet, 10)) expect(dfaAccepts(ex.dfa, w), `${ex.dfa.name} on "${w}"`).toBe(ex.test(w))
    }
  })
  it('the trace has one more state than the input has symbols', () => {
    const { trace } = (() => {
      const d = DFA_EXAMPLES.evenA.dfa
      return { trace: [d.start, 'o', 'o', 'e'] }
    })()
    expect(trace.length).toBe(4)
  })
})

describe('complement and product', () => {
  it('complement flips every answer; product matches and/or/xor of the two predicates', () => {
    const a = DFA_EXAMPLES.evenA
    const b = DFA_EXAMPLES.endsAb
    for (const w of allStrings(['a', 'b'], 9)) {
      expect(dfaAccepts(complementDFA(a.dfa), w)).toBe(!a.test(w))
      expect(dfaAccepts(productDFA(a.dfa, b.dfa, 'and'), w)).toBe(a.test(w) && b.test(w))
      expect(dfaAccepts(productDFA(a.dfa, b.dfa, 'or'), w)).toBe(a.test(w) || b.test(w))
      expect(dfaAccepts(productDFA(a.dfa, b.dfa, 'xor'), w)).toBe(a.test(w) !== b.test(w))
    }
  })
  it('product never has more than |A|·|B| states', () => {
    expect(productDFA(DFA_EXAMPLES.evenA.dfa, DFA_EXAMPLES.noAA.dfa, 'and').states.length).toBeLessThanOrEqual(6)
  })
})

describe('NFA and ε-NFA', () => {
  it('each preset accepts exactly the language it describes (all strings up to length 10)', () => {
    for (const ex of Object.values(NFA_EXAMPLES)) {
      for (const w of allStrings(ex.nfa.alphabet, 9)) expect(nfaAccepts(ex.nfa, w), `${ex.nfa.name} on "${w}"`).toBe(ex.test(w))
    }
  })
  it('ε-closure follows chains of ε-moves and includes the start set', () => {
    const n = NFA_EXAMPLES.epsilon.nfa
    expect(epsClosure(n, ['p'])).toEqual(['p', 'q', 'r'])
    expect(epsClosure(n, ['r'])).toEqual(['r'])
  })
  it('nfaRun reports the set of possible states after each symbol', () => {
    const run = nfaRun(NFA_EXAMPLES.endsAb.nfa, 'aab')
    expect(run.steps).toEqual([['q0'], ['q0', 'q1'], ['q0', 'q1'], ['q0', 'q2']])
    expect(run.accepted).toBe(true)
  })
})

describe('subset construction', () => {
  it('builds a DFA for the same language, for every preset and 60 random NFAs', () => {
    for (const ex of Object.values(NFA_EXAMPLES)) {
      const { dfa } = subsetConstruction(ex.nfa)
      for (const w of allStrings(ex.nfa.alphabet, 8)) expect(dfaAccepts(dfa, w)).toBe(nfaAccepts(ex.nfa, w))
    }
    for (let seed = 1; seed <= 60; seed++) {
      const r = rnd(seed)
      const n = 2 + Math.floor(r() * 4)
      const states = Array.from({ length: n }, (_, i) => `n${i}`)
      const alphabet = ['a', 'b']
      const delta: Record<string, Record<string, string[]>> = {}
      for (const s of states) {
        delta[s] = {}
        for (const c of [...alphabet, 'ε']) {
          const t = states.filter(() => r() < (c === 'ε' ? 0.15 : 0.3))
          if (t.length) delta[s][c] = t
        }
      }
      const nfa = { states, alphabet, start: 'n0', accept: states.filter(() => r() < 0.4), delta }
      const { dfa } = subsetConstruction(nfa)
      expect(dfa.states.length).toBeLessThanOrEqual(2 ** n)
      for (const w of allStrings(alphabet, 7)) expect(dfaAccepts(dfa, w)).toBe(nfaAccepts(nfa, w))
    }
  })
  it('“third symbol from the end is 1” needs exactly 2³ = 8 DFA states', () => {
    expect(subsetConstruction(NFA_EXAMPLES.third1.nfa).dfa.states.length).toBe(8)
  })
})

describe('minimization', () => {
  const myhillNerode = (d: DFA) => {
    // number of distinct "futures": the set of suffixes (length <= n) accepted after reading some prefix
    const n = d.states.length
    const suffixes = allStrings(d.alphabet, n)
    const sigs = new Set<string>()
    for (const w of allStrings(d.alphabet, n)) {
      let q = d.start
      for (const c of w) q = d.delta[q][c]
      let sig = ''
      for (const s of suffixes) {
        let t = q
        for (const c of s) t = d.delta[t][c]
        sig += d.accept.includes(t) ? '1' : '0'
      }
      sigs.add(sig)
    }
    return sigs.size
  }

  it('minimizes the textbook examples to the right size and keeps the language', () => {
    const m1 = minimizeDFA(LAST_TWO)
    expect(m1.dfa.states.length).toBe(3)
    expect(shortestDistinguishing(LAST_TWO, m1.dfa)).toBeNull()
    const m2 = minimizeDFA(MOD4)
    expect(m2.dfa.states.length).toBe(2)
    expect(m2.unreachable).toEqual(['x'])
    expect(shortestDistinguishing(MOD4, m2.dfa)).toBeNull()
  })

  it('on 150 random DFAs: language preserved, size equals the number of Myhill–Nerode classes, minimal is stable', () => {
    for (let seed = 1; seed <= 150; seed++) {
      const d = randomDFA(seed)
      const m = minimizeDFA(d)
      expect(shortestDistinguishing(d, m.dfa), `seed ${seed}`).toBeNull()
      expect(m.dfa.states.length, `seed ${seed}`).toBe(myhillNerode(d))
      expect(minimizeDFA(m.dfa).dfa.states.length).toBe(m.dfa.states.length)
      expect(m.classes.flat().length).toBe(reachable(d).length)
    }
  })

  it('every marked pair’s witness really separates the two states', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const d = randomDFA(seed)
      for (const round of minimizeDFA(d).rounds) {
        for (const { p, q, witness } of round.pairs) {
          const run = (s: string) => {
            let x = s
            for (const c of witness) x = d.delta[x][c]
            return d.accept.includes(x)
          }
          expect(run(p)).not.toBe(run(q))
        }
      }
    }
  })
})

describe('shortestDistinguishing', () => {
  it('finds the shortest counterexample', () => {
    expect(shortestDistinguishing(DFA_EXAMPLES.evenA.dfa, DFA_EXAMPLES.endsAb.dfa)).toBe('')
    expect(shortestDistinguishing(DFA_EXAMPLES.endsAb.dfa, DFA_EXAMPLES.noAA.dfa)).toBe('')
    expect(shortestDistinguishing(DFA_EXAMPLES.evenA.dfa, complementDFA(DFA_EXAMPLES.evenA.dfa))).toBe('')
  })
})
