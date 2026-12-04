import { describe, expect, it } from 'vitest'
import { allStrings } from './automata'
import { diagonal, TM_EXAMPLES, tmRun } from './turing'

describe('Turing machine examples', () => {
  for (const key of ['anbncn', 'palindrome'] as const) {
    it(`${key} decides its language on every string up to length 8`, () => {
      const ex = TM_EXAMPLES[key]
      for (const w of allStrings(ex.alphabet, key === 'anbncn' ? 8 : 9)) {
        const r = tmRun(ex.tm, w)
        expect(r.status, `${key} on "${w}"`).toBe(ex.test(w) ? 'accept' : 'reject')
      }
    })
  }
  it('binary increment matches arithmetic for 0..300 (and the tape shows the answer)', () => {
    const tm = TM_EXAMPLES.increment.tm
    for (let n = 1; n <= 300; n++) {
      const r = tmRun(tm, n.toString(2))
      expect(r.status).toBe('accept')
      const last = r.configs.at(-1)!
      expect(last.tape.join('').replace(/_/g, '')).toBe((n + 1).toString(2))
    }
  })
  it('a looping machine is reported as a timeout, not as reject', () => {
    expect(tmRun(TM_EXAMPLES.loop.tm, 'a', 200).status).toBe('timeout')
    expect(tmRun(TM_EXAMPLES.loop.tm, '', 200).status).toBe('accept')
  })
  it('every step changes the configuration by one legal move (head moves at most one cell)', () => {
    const r = tmRun(TM_EXAMPLES.anbncn.tm, 'aabbcc')
    for (let i = 1; i < r.configs.length; i++) {
      const a = r.configs[i - 1]
      const b = r.configs[i]
      const shift = b.tape.length - a.tape.length
      expect(Math.abs(b.head - a.head - (b.tape.length > a.tape.length && b.head === 0 ? -1 : 0))).toBeLessThanOrEqual(1 + Math.max(0, shift))
    }
    expect(r.status).toBe('accept')
  })
})

describe('diagonalization', () => {
  it('the flipped diagonal differs from every row of any table, for 200 random tables', () => {
    let s = 17
    const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296
    for (let t = 0; t < 200; t++) {
      const n = 1 + Math.floor(rnd() * 8)
      const table = Array.from({ length: n }, () => Array.from({ length: n }, () => rnd() < 0.5))
      const d = diagonal(table)
      for (let i = 0; i < n; i++) expect(d[i]).not.toBe(table[i][i])
      for (const row of table) expect(row.every((v, j) => v === d[j])).toBe(false)
    }
  })
})
