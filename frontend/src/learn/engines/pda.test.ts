import { describe, expect, it } from 'vitest'
import { allStrings } from './automata'
import { cyk, GRAMMAR_EXAMPLES, language, parseGrammar, toCNF } from './cfg'
import { cfgToPda, PDA_EXAMPLES, pdaAccepts, pdaRun } from './pda'

describe('PDA presets', () => {
  it('each accepts exactly its language (all strings up to length 9)', () => {
    for (const [key, ex] of Object.entries(PDA_EXAMPLES)) {
      for (const w of allStrings(ex.alphabet, 9)) expect(pdaAccepts(ex.pda, w), `${key} on "${w}"`).toBe(ex.test(w))
    }
  })
  it('the accepting trace is a valid computation: each step follows a rule and the stack evolves correctly', () => {
    const p = PDA_EXAMPLES.anbn.pda
    const r = pdaRun(p, 'aaabbb')
    expect(r.accepted).toBe(true)
    const t = r.trace!
    expect(t[0]).toMatchObject({ state: 'q0', pos: 0, stack: 'Z' })
    for (let i = 1; i < t.length; i++) {
      const rule = t[i].via!
      expect(t[i - 1].state).toBe(rule.from)
      expect(t[i].state).toBe(rule.to)
      expect(t[i].pos - t[i - 1].pos).toBe(rule.read === 'ε' ? 0 : 1)
      const popped = rule.pop === 'ε' ? t[i - 1].stack : t[i - 1].stack.slice(1)
      expect(t[i].stack).toBe(rule.push + popped)
    }
    expect(Math.max(...t.map((c) => c.stack.length))).toBe(4)
  })
})

describe('CFG → PDA', () => {
  it('the PDA accepts exactly the grammar’s language, checked against derivation search and CYK (all strings ≤ 6)', () => {
    for (const text of ['S -> aSb | ε', GRAMMAR_EXAMPLES.palindrome.text, GRAMMAR_EXAMPLES.parens.text, GRAMMAR_EXAMPLES.unambiguous.text, 'S -> AB\nA -> aA | a\nB -> bB | b']) {
      const g = parseGrammar(text)
      const pda = cfgToPda(g)
      const cnf = toCNF(g)
      const truth = new Set(language(g, 6))
      const terms = pda.alphabet
      for (const w of allStrings(terms, 6)) {
        const got = pdaAccepts(pda, w)
        expect(got, `${text.replace(/\n/g, '; ')} on "${w}"`).toBe(truth.has(w))
        expect(cyk(cnf, w).accepted).toBe(got)
      }
    }
  })
  it('uses one state and the grammar’s rules', () => {
    const pda = cfgToPda(parseGrammar('S -> aSb | ε'))
    expect(pda.states).toEqual(['q'])
    expect(pda.rules.length).toBe(2 + 2)
    expect(pda.initial).toBe('S')
  })
})
