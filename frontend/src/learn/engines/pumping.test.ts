import { describe, expect, it } from 'vitest'
import { allStrings, dfaAccepts, DFA_EXAMPLES, type DFA } from './automata'
import { dfaPumping, LANGUAGES, pump, pumpTable, splits } from './pumping'

describe('splits', () => {
  it('lists exactly the splits with |xy| ≤ p and |y| ≥ 1', () => {
    const all = splits('abcde', 3)
    expect(all.length).toBe(1 + 2 + 3)
    for (const s of all) {
      expect(s.x + s.y + s.z).toBe('abcde')
      expect(s.x.length + s.y.length).toBeLessThanOrEqual(3)
      expect(s.y.length).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('language predicates', () => {
  it('match independent definitions', () => {
    expect(LANGUAGES.anbn.test('aabb')).toBe(true)
    expect(LANGUAGES.anbn.test('abab')).toBe(false)
    expect(LANGUAGES.anbn.test('')).toBe(true)
    expect(LANGUAGES.squares.test('aaaa')).toBe(true)
    expect(LANGUAGES.squares.test('aaa')).toBe(false)
    expect(LANGUAGES.ww.test('abab')).toBe(true)
    expect(LANGUAGES.ww.test('aba')).toBe(false)
    expect(LANGUAGES.palindrome.test('abba')).toBe(true)
  })
})

describe('the pumping game', () => {
  it('for every non-regular example, the chosen string beats EVERY split, for p = 1..8', () => {
    for (const [key, lang] of Object.entries(LANGUAGES)) {
      if (lang.regular) continue
      for (let p = 1; p <= 8; p++) {
        const w = lang.example(p)
        expect(lang.test(w), `${key} p=${p} example must be in the language`).toBe(true)
        expect(w.length).toBeGreaterThanOrEqual(p)
        const t = pumpTable(lang, w, p)
        expect(t.allBroken, `${key} p=${p}`).toBe(true)
      }
    }
  })
  it('for regular examples some split always survives pumping (so the lemma cannot refute them)', () => {
    for (const [key, lang] of Object.entries(LANGUAGES)) {
      if (!lang.regular) continue
      for (let p = 2; p <= 8; p++) {
        const w = lang.example(p)
        expect(lang.test(w)).toBe(true)
        const surviving = pumpTable(lang, w, p, 5).rows.filter((r) => r.breakI === null)
        expect(surviving.length, `${key} p=${p}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('the lemma’s proof, as code', () => {
  const randomDFA = (seed: number): DFA => {
    let s = seed * 104729
    const r = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296
    const n = 1 + Math.floor(r() * 6)
    const states = Array.from({ length: n }, (_, i) => `s${i}`)
    const delta: DFA['delta'] = {}
    for (const st of states) delta[st] = { a: states[Math.floor(r() * n)], b: states[Math.floor(r() * n)] }
    return { states, alphabet: ['a', 'b'], start: 's0', accept: states.filter(() => r() < 0.5), delta }
  }
  it('any accepted string of length ≥ #states pumps: |xy| ≤ p, |y| ≥ 1 and xyⁱz stays accepted for i = 0..5', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const d = randomDFA(seed)
      for (const w of allStrings(['a', 'b'], 9)) {
        if (!dfaAccepts(d, w) || w.length < d.states.length) continue
        const dec = dfaPumping(d, w)!
        expect(dec).not.toBeNull()
        expect(dec.x + dec.y + dec.z).toBe(w)
        expect(dec.x.length + dec.y.length).toBeLessThanOrEqual(d.states.length)
        expect(dec.y.length).toBeGreaterThanOrEqual(1)
        for (let i = 0; i <= 5; i++) expect(dfaAccepts(d, pump(dec, i))).toBe(true)
      }
    }
  })
  it('returns null when the string is shorter than the number of states', () => {
    expect(dfaPumping(DFA_EXAMPLES.endsAb.dfa, 'a')).toBeNull()
  })
})
