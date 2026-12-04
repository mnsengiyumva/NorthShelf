// Regular expressions: parsing, Thompson construction, an independent matcher (Brzozowski derivatives),
// and DFA → regex by state elimination.
import { EPS, type DFA, type NFA } from './automata'

export type Re =
  | { t: 'eps' }
  | { t: 'empty' }
  | { t: 'sym'; c: string }
  | { t: 'cat'; l: Re; r: Re }
  | { t: 'alt'; l: Re; r: Re }
  | { t: 'star'; e: Re }

export const EMPTY: Re = { t: 'empty' }
export const EPSILON: Re = { t: 'eps' }

// Smart constructors: they apply the simple identities (∅r = ∅, εr = r, r|∅ = r, (r*)* = r*, ...) so results stay small.
export const sym = (c: string): Re => ({ t: 'sym', c })
export function cat(l: Re, r: Re): Re {
  if (l.t === 'empty' || r.t === 'empty') return EMPTY
  if (l.t === 'eps') return r
  if (r.t === 'eps') return l
  return { t: 'cat', l, r }
}
export function alt(l: Re, r: Re): Re {
  if (l.t === 'empty') return r
  if (r.t === 'empty') return l
  if (show(l) === show(r)) return l
  return { t: 'alt', l, r }
}
export function star(e: Re): Re {
  if (e.t === 'empty' || e.t === 'eps') return EPSILON
  if (e.t === 'star') return e
  return { t: 'star', e }
}

/** Union is written `|`. Concatenation is juxtaposition. `*` is Kleene star. `ε` and `∅` are literals. */
export function parseRegex(src: string): Re {
  let i = 0
  const peek = () => src[i]
  const fail = (m: string): never => {
    throw new Error(m)
  }
  function parseAlt(): Re {
    let r = parseCat()
    while (peek() === '|') {
      i++
      r = alt(r, parseCat())
    }
    return r
  }
  function parseCat(): Re {
    let r: Re = EPSILON
    let any = false
    while (i < src.length && peek() !== '|' && peek() !== ')') {
      const f = parseStar()
      r = any ? cat(r, f) : f
      any = true
    }
    return r
  }
  function parseStar(): Re {
    let a = parseAtom()
    while (peek() === '*') {
      i++
      a = star(a)
    }
    return a
  }
  function parseAtom(): Re {
    const c = peek()
    if (c === '(') {
      i++
      const r = parseAlt()
      if (peek() !== ')') fail('Missing a closing parenthesis')
      i++
      return r
    }
    if (c === ε) {
      i++
      return EPSILON
    }
    if (c === '∅') {
      i++
      return EMPTY
    }
    if (c === '*' ) return fail('A * needs something to repeat')
    if (c === '|' || c === ')') return fail(`Unexpected ${c}`)
    if (c === undefined) return fail('Unexpected end of expression')
    i++
    return sym(c)
  }
  const r = parseAlt()
  if (i < src.length) fail(`Unexpected ${src[i]}`)
  return r
}
const ε = EPS

export function show(r: Re, prec = 0): string {
  switch (r.t) {
    case 'eps':
      return 'ε'
    case 'empty':
      return '∅'
    case 'sym':
      return r.c
    case 'star': {
      const inner = show(r.e, 3)
      return `${inner}*`
    }
    case 'cat': {
      const s = `${show(r.l, 1)}${show(r.r, 1)}`
      return prec > 1 ? `(${s})` : s
    }
    case 'alt': {
      const s = `${show(r.l, 0)}|${show(r.r, 0)}`
      return prec > 0 ? `(${s})` : s
    }
  }
}

export function symbolsOf(r: Re): string[] {
  const out = new Set<string>()
  const walk = (x: Re) => {
    if (x.t === 'sym') out.add(x.c)
    else if (x.t === "cat" || x.t === "alt") { walk(x.l); walk(x.r) }
    else if (x.t === 'star') walk(x.e)
  }
  walk(r)
  return [...out].sort()
}

// ----------------------------------------------------------------------------- Thompson construction

export type Thompson = { nfa: NFA; steps: string[] }

/** Thompson's construction: each operator builds a small ε-NFA fragment with one start and one accept state. */
export function thompson(r: Re, alphabet: string[] = symbolsOf(r)): Thompson {
  let n = 0
  const delta: Record<string, Record<string, string[]>> = {}
  const states: string[] = []
  const steps: string[] = []
  const fresh = () => {
    const s = `q${n++}`
    states.push(s)
    delta[s] = {}
    return s
  }
  const edge = (a: string, c: string, b: string) => {
    ;(delta[a][c] ??= []).push(b)
  }
  function build(x: Re): [string, string] {
    switch (x.t) {
      case 'eps': {
        const a = fresh()
        const b = fresh()
        edge(a, EPS, b)
        steps.push(`ε: two states joined by an ε-move`)
        return [a, b]
      }
      case 'empty': {
        const a = fresh()
        const b = fresh()
        steps.push('∅: two states with no way across')
        return [a, b]
      }
      case 'sym': {
        const a = fresh()
        const b = fresh()
        edge(a, x.c, b)
        steps.push(`${x.c}: one arrow labelled ${x.c}`)
        return [a, b]
      }
      case 'cat': {
        const [a1, b1] = build(x.l)
        const [a2, b2] = build(x.r)
        edge(b1, EPS, a2)
        steps.push(`concatenation: ε from the end of the first part to the start of the second`)
        return [a1, b2]
      }
      case 'alt': {
        const [a1, b1] = build(x.l)
        const [a2, b2] = build(x.r)
        const a = fresh()
        const b = fresh()
        edge(a, EPS, a1)
        edge(a, EPS, a2)
        edge(b1, EPS, b)
        edge(b2, EPS, b)
        steps.push('union: a new start with ε to both options, and both ends ε to a new accept')
        return [a, b]
      }
      case 'star': {
        const [a1, b1] = build(x.e)
        const a = fresh()
        const b = fresh()
        edge(a, EPS, a1)
        edge(a, EPS, b)
        edge(b1, EPS, a1)
        edge(b1, EPS, b)
        steps.push('star: ε to skip entirely, and ε from the end back to the start to repeat')
        return [a, b]
      }
    }
  }
  const [start, accept] = build(r)
  return { nfa: { name: `Thompson NFA for ${show(r)}`, states, alphabet, start, accept: [accept], delta }, steps }
}

// ----------------------------------------------------------------------------- derivatives (independent matcher)

export function nullable(r: Re): boolean {
  switch (r.t) {
    case 'eps':
    case 'star':
      return true
    case 'empty':
    case 'sym':
      return false
    case 'cat':
      return nullable(r.l) && nullable(r.r)
    case 'alt':
      return nullable(r.l) || nullable(r.r)
  }
}

export function derivative(r: Re, c: string): Re {
  switch (r.t) {
    case 'eps':
    case 'empty':
      return EMPTY
    case 'sym':
      return r.c === c ? EPSILON : EMPTY
    case 'alt':
      return alt(derivative(r.l, c), derivative(r.r, c))
    case 'star':
      return cat(derivative(r.e, c), r)
    case 'cat': {
      const left = cat(derivative(r.l, c), r.r)
      return nullable(r.l) ? alt(left, derivative(r.r, c)) : left
    }
  }
}

export function matches(r: Re, w: string): boolean {
  let cur = r
  for (const c of w) cur = derivative(cur, c)
  return nullable(cur)
}

// ----------------------------------------------------------------------------- DFA → regex

/** State elimination: add a fresh start and accept state, then remove the original states one at a time. */
export function dfaToRegex(d: DFA): { re: Re; log: { removed: string; result: string }[] } {
  const START = '⊢'
  const END = '⊣'
  const nodes = [START, ...d.states, END]
  const R = new Map<string, Re>()
  const k = (a: string, b: string) => `${a}\u0000${b}`
  const get = (a: string, b: string) => R.get(k(a, b)) ?? EMPTY
  const add = (a: string, b: string, r: Re) => R.set(k(a, b), alt(get(a, b), r))
  add(START, d.start, EPSILON)
  for (const f of d.accept) add(f, END, EPSILON)
  for (const s of d.states) for (const c of d.alphabet) add(s, d.delta[s][c], sym(c))

  const log: { removed: string; result: string }[] = []
  let alive = [...nodes]
  for (const rip of d.states) {
    alive = alive.filter((x) => x !== rip)
    const loop = star(get(rip, rip))
    for (const a of alive) {
      for (const b of alive) {
        if (a === END || b === START) continue
        const through = cat(cat(get(a, rip), loop), get(rip, b))
        if (through.t !== 'empty') R.set(k(a, b), alt(get(a, b), through))
      }
    }
    log.push({ removed: rip, result: show(get(START, END)) })
  }
  return { re: get(START, END), log }
}

// ----------------------------------------------------------------------------- examples

export const REGEX_EXAMPLES: { re: string; alphabet: string[]; note: string }[] = [
  { re: '(a|b)*abb', alphabet: ['a', 'b'], note: 'strings over {a, b} that end in abb' },
  { re: 'a*b*', alphabet: ['a', 'b'], note: 'any number of a’s followed by any number of b’s' },
  { re: '(ab)*', alphabet: ['a', 'b'], note: 'zero or more copies of ab' },
  { re: '(0|1)*00(0|1)*', alphabet: ['0', '1'], note: 'binary strings containing two 0s in a row' },
  { re: '1(0|1)*0|0', alphabet: ['0', '1'], note: 'even binary numbers with no leading zeros' },
  { re: '(a|ε)b*', alphabet: ['a', 'b'], note: 'an optional a, then b’s' },
]
