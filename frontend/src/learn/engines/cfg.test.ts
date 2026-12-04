import { describe, expect, it } from 'vitest'
import { allStrings } from './automata'
import { cyk, GRAMMAR_EXAMPLES, language, leftmostDerivations, nullableSet, parseGrammar, sententialForms, toCNF, treeFromSteps, treeYield } from './cfg'

describe('parseGrammar', () => {
  it('reads rules, alternatives and ε', () => {
    const g = parseGrammar('S -> aSb | ε\nT -> a | bT')
    expect(g.start).toBe('S')
    expect(g.rules.S).toEqual([['a', 'S', 'b'], []])
    expect(g.rules.T).toEqual([['a'], ['b', 'T']])
  })
  it('rejects malformed input and undefined non-terminals', () => {
    expect(() => parseGrammar('S = a')).toThrow()
    expect(() => parseGrammar('S -> aB')).toThrow(/B/)
    expect(() => parseGrammar('')).toThrow()
  })
  it('nullable non-terminals', () => {
    expect([...nullableSet(parseGrammar('S -> AB\nA -> a | ε\nB -> A | b'))].sort()).toEqual(['A', 'B', 'S'])
  })
})

describe('language() (brute-force derivation search)', () => {
  it('generates the right strings for known grammars', () => {
    expect(language(parseGrammar('S -> aSb | ε'), 6)).toEqual(['', 'ab', 'aabb', 'aaabbb'])
    const pal = language(parseGrammar(GRAMMAR_EXAMPLES.palindrome.text), 5)
    expect(pal).toEqual(allStrings(['a', 'b'], 5).filter((w) => w === [...w].reverse().join('')))
  })
})

describe('Chomsky normal form and CYK', () => {
  const grammars = [
    'S -> aSb | ε',
    GRAMMAR_EXAMPLES.palindrome.text,
    GRAMMAR_EXAMPLES.parens.text,
    GRAMMAR_EXAMPLES.ambiguous.text,
    GRAMMAR_EXAMPLES.unambiguous.text,
    'S -> AB | ε\nA -> aA | a\nB -> bB | ε',
    'S -> SS | a | b',
    'S -> aSa | T\nT -> bT | ε',
    'S -> ASB | ε\nA -> a\nB -> b',
  ]
  it('CYK on the CNF accepts exactly the strings the original grammar generates (all strings up to length 6 over its terminals)', () => {
    for (const text of grammars) {
      const g = parseGrammar(text)
      const terms = [...new Set(Object.values(g.rules).flat().flat().filter((s) => !/^[A-Z]$/.test(s)))]
      const cnf = toCNF(g)
      const truth = new Set(language(g, 6))
      for (const w of allStrings(terms, 6)) expect(cyk(cnf, w).accepted, `${text.replace(/\n/g, '; ')} on "${w}"`).toBe(truth.has(w))
    }
  })
  it('every CNF rule is A → a or A → BC', () => {
    for (const text of grammars) {
      const cnf = toCNF(parseGrammar(text))
      for (const u of cnf.unit) expect(u.t).toMatch(/^[^A-Z]$/)
      for (const p of cnf.pair) expect(`${p.b}${p.c}`).toMatch(/^[A-Z]\w*[A-Z]\w*$/)
      expect(cnf.steps.length).toBe(5)
    }
  })
})

describe('derivations, ambiguity and parse trees', () => {
  it('a+a*a has two leftmost derivations in the ambiguous grammar and one in the layered grammar', () => {
    expect(leftmostDerivations(parseGrammar(GRAMMAR_EXAMPLES.ambiguous.text), 'a+a*a').length).toBe(2)
    expect(leftmostDerivations(parseGrammar(GRAMMAR_EXAMPLES.unambiguous.text), 'a+a*a').length).toBe(1)
  })
  it('the number of leftmost derivations of a+a+...+a is a Catalan number in the ambiguous grammar', () => {
    const g = parseGrammar('E -> E+E | a')
    const catalan = [1, 1, 2, 5, 14]
    for (let k = 1; k <= 4; k++) expect(leftmostDerivations(g, Array(k + 1).fill('a').join('+'), 100).length).toBe(catalan[k])
  })
  it('tree yield equals the input, and the sentential forms end at the input', () => {
    for (const ex of Object.values(GRAMMAR_EXAMPLES)) {
      const g = parseGrammar(ex.text)
      const [d] = leftmostDerivations(g, ex.sample)
      expect(d, ex.name).toBeDefined()
      expect(treeYield(treeFromSteps(g, d))).toBe(ex.sample)
      expect(sententialForms(g, d).at(-1)).toBe(ex.sample)
    }
  })
  it('strings outside the language have no derivation', () => {
    expect(leftmostDerivations(parseGrammar('S -> aSb | ε'), 'aab').length).toBe(0)
  })
})
