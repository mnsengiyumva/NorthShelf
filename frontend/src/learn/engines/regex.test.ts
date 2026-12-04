import { describe, expect, it } from 'vitest'
import { allStrings, dfaAccepts, DFA_EXAMPLES, nfaAccepts, subsetConstruction, type DFA } from './automata'
import { dfaToRegex, matches, parseRegex, REGEX_EXAMPLES, show, thompson } from './regex'

// A tiny backtracking matcher built on JavaScript's own RegExp, as a third independent oracle.
const js = (re: string) => new RegExp(`^(?:${re.replace(/ε/g, '').replace(/∅/g, '(?!)')})$`)

describe('parser and printer', () => {
  it('round-trips through show()', () => {
    for (const src of ['a|b', 'ab*', '(a|b)*abb', 'a(b|c)*', '(ab)*', 'a**']) {
      const r = parseRegex(src)
      expect(show(parseRegex(show(r)))).toBe(show(r))
    }
  })
  it('star binds tighter than concatenation, which binds tighter than union', () => {
    expect(show(parseRegex('ab*|c'))).toBe('ab*|c')
    expect(matches(parseRegex('ab*|c'), 'abbb')).toBe(true)
    expect(matches(parseRegex('ab*|c'), 'cb')).toBe(false)
    expect(matches(parseRegex('(ab)*'), 'abab')).toBe(true)
    expect(matches(parseRegex('ab*'), 'abab')).toBe(false)
  })
  it('reports malformed expressions', () => {
    expect(() => parseRegex('(a|b')).toThrow()
    expect(() => parseRegex('*a')).toThrow()
    expect(() => parseRegex('a)')).toThrow()
  })
})

describe('derivative matcher', () => {
  it('agrees with JavaScript regular expressions on every example up to length 9', () => {
    for (const ex of REGEX_EXAMPLES) {
      const r = parseRegex(ex.re)
      const j = js(ex.re)
      for (const w of allStrings(ex.alphabet, 9)) expect(matches(r, w), `${ex.re} on "${w}"`).toBe(j.test(w))
    }
  })
})

describe('Thompson construction', () => {
  it('the ε-NFA accepts exactly what the derivative matcher accepts, up to length 8', () => {
    const extra = ['(a|b)*', 'a*b*a*', '(a*b)*', '∅', 'ε', '(a|ε)(b|ε)', 'a(a|b)*b|ε', '((a|b)(a|b))*']
    for (const src of [...REGEX_EXAMPLES.map((e) => e.re), ...extra]) {
      const r = parseRegex(src)
      const alphabet = src.includes('0') || src.includes('1') ? ['0', '1'] : ['a', 'b']
      const { nfa } = thompson(r, alphabet)
      for (const w of allStrings(alphabet, 8)) expect(nfaAccepts(nfa, w), `${src} on "${w}"`).toBe(matches(r, w))
    }
  })
  it('has one accept state and at most 2 states per symbol/operator (so size is linear)', () => {
    const r = parseRegex('(a|b)*abb')
    const { nfa } = thompson(r)
    expect(nfa.accept.length).toBe(1)
    expect(nfa.states.length).toBeLessThanOrEqual(2 * 11)
  })
  it('regex → ε-NFA → DFA stays correct', () => {
    const r = parseRegex('(a|b)*abb')
    const { dfa } = subsetConstruction(thompson(r).nfa)
    for (const w of allStrings(['a', 'b'], 9)) expect(dfaAccepts(dfa, w)).toBe(w.endsWith('abb'))
  })
})

describe('state elimination (DFA → regex)', () => {
  it('the regex describes exactly the DFA’s language, for the presets', () => {
    for (const ex of Object.values(DFA_EXAMPLES)) {
      const { re } = dfaToRegex(ex.dfa)
      for (const w of allStrings(ex.dfa.alphabet, 8)) expect(matches(re, w), `${ex.dfa.name}: ${show(re)} on "${w}"`).toBe(dfaAccepts(ex.dfa, w))
    }
  })
  it('works on 60 random small DFAs', () => {
    for (let seed = 1; seed <= 60; seed++) {
      let s = seed * 7919
      const r = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296
      const n = 1 + Math.floor(r() * 4)
      const states = Array.from({ length: n }, (_, i) => `s${i}`)
      const delta: DFA['delta'] = {}
      for (const st of states) delta[st] = { a: states[Math.floor(r() * n)], b: states[Math.floor(r() * n)] }
      const d: DFA = { states, alphabet: ['a', 'b'], start: 's0', accept: states.filter(() => r() < 0.5), delta }
      const { re } = dfaToRegex(d)
      for (const w of allStrings(['a', 'b'], 7)) expect(matches(re, w), `seed ${seed}: ${show(re)} on "${w}"`).toBe(dfaAccepts(d, w))
    }
  })
})
