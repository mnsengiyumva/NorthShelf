// Context-free grammars: parsing, language generation, Chomsky normal form, CYK, derivations and parse trees.
export type Grammar = { start: string; rules: Record<string, string[][]>; order: string[] }

export const isNT = (s: string) => /^[A-Z]/.test(s)

export function parseGrammar(text: string): Grammar {
  const rules: Record<string, string[][]> = {}
  const order: string[] = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const m = line.match(/^([A-Z])\s*(?:->|→)\s*(.*)$/)
    if (!m) throw new Error(`Cannot read “${line}”. Write rules like S -> aSb | ε (non-terminals are capital letters).`)
    const [, lhs, rhs] = m
    if (!rules[lhs]) {
      rules[lhs] = []
      order.push(lhs)
    }
    for (const alt of rhs.split('|')) {
      const body = alt.replace(/\s+/g, '')
      rules[lhs].push(body === '' || body === 'ε' ? [] : [...body])
    }
  }
  if (!order.length) throw new Error('The grammar has no rules.')
  for (const rhsList of Object.values(rules)) for (const rhs of rhsList) for (const s of rhs) if (isNT(s) && !rules[s]) throw new Error(`${s} is used but has no rules.`)
  return { start: order[0], rules, order }
}

export const showRhs = (rhs: string[]) => (rhs.length ? rhs.join('') : 'ε')
export const showGrammar = (g: Grammar) => g.order.map((a) => `${a} → ${g.rules[a].map(showRhs).join(' | ')}`).join('\n')

export function nullableSet(g: Grammar): Set<string> {
  const nul = new Set<string>()
  for (let changed = true; changed; ) {
    changed = false
    for (const a of Object.keys(g.rules)) {
      if (nul.has(a)) continue
      if (g.rules[a].some((rhs) => rhs.every((s) => isNT(s) && nul.has(s)))) {
        nul.add(a)
        changed = true
      }
    }
  }
  return nul
}

/** Every terminal string of length ≤ maxLen that the grammar generates (breadth-first over sentential forms, leftmost first). */
export function language(g: Grammar, maxLen: number, cap = 400000): string[] {
  const nul = nullableSet(g)
  const out = new Set<string>()
  const seen = new Set<string>([g.start])
  const queue: string[][] = [[g.start]]
  let work = 0
  while (queue.length && work++ < cap) {
    const f = queue.shift()!
    const i = f.findIndex(isNT)
    if (i < 0) {
      out.add(f.join(''))
      continue
    }
    for (const rhs of g.rules[f[i]]) {
      const n = [...f.slice(0, i), ...rhs, ...f.slice(i + 1)]
      const needed = n.filter((s) => !isNT(s) || !nul.has(s)).length
      if (needed > maxLen || n.length > maxLen + 6) continue
      const key = n.join(' ')
      if (!seen.has(key)) {
        seen.add(key)
        queue.push(n)
      }
    }
  }
  return [...out].filter((w) => w.length <= maxLen).sort((a, b) => a.length - b.length || (a < b ? -1 : 1))
}

// ----------------------------------------------------------------------------- Chomsky normal form

export type CNF = {
  start: string
  generatesEmpty: boolean
  /** A → a */
  unit: { a: string; t: string }[]
  /** A → B C */
  pair: { a: string; b: string; c: string }[]
  steps: { name: string; grammar: string }[]
}

type Rules = Map<string, string[][]>

const show = (r: Rules) =>
  [...r.entries()]
    .filter(([, v]) => v.length)
    .map(([a, v]) => `${a} → ${v.map((x) => (x.length ? x.join('') : 'ε')).join(' | ')}`)
    .join('\n')

const dedupe = (alts: string[][]) => {
  const seen = new Set<string>()
  return alts.filter((x) => {
    const k = x.join('\u0001')
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

export function toCNF(g: Grammar): CNF {
  let rules: Rules = new Map(g.order.map((a) => [a, g.rules[a].map((x) => [...x])]))
  const steps: CNF['steps'] = []
  const fresh = (base: string) => {
    let i = 1
    while (rules.has(`${base}${i}`)) i++
    return `${base}${i}`
  }
  // START: a new start symbol that never appears on a right-hand side
  const start = fresh('S')
  rules = new Map([[start, [[g.start]]], ...rules])
  steps.push({ name: '1. New start symbol (so the start never appears on a right-hand side)', grammar: show(rules) })

  // DEL: remove ε-rules
  const nul = nullableSet({ start, rules: Object.fromEntries(rules), order: [...rules.keys()] })
  const generatesEmpty = nul.has(start)
  const next: Rules = new Map()
  for (const [a, alts] of rules) {
    const out: string[][] = []
    for (const rhs of alts) {
      let variants: string[][] = [[]]
      for (const s of rhs) {
        const withS = variants.map((v) => [...v, s])
        variants = isNT(s) && nul.has(s) ? [...variants, ...withS] : withS
      }
      for (const v of variants) if (v.length) out.push(v)
    }
    next.set(a, dedupe(out))
  }
  rules = next
  steps.push({ name: '2. Remove ε-rules (add a copy of each rule with every nullable symbol omitted)', grammar: show(rules) })

  // UNIT: remove A → B
  const unitClosure = (a: string) => {
    const seen = new Set([a])
    const queue = [a]
    while (queue.length) {
      const x = queue.shift()!
      for (const rhs of rules.get(x) ?? []) if (rhs.length === 1 && isNT(rhs[0]) && !seen.has(rhs[0])) (seen.add(rhs[0]), queue.push(rhs[0]))
    }
    return seen
  }
  const next2: Rules = new Map()
  for (const a of rules.keys()) {
    const out: string[][] = []
    for (const b of unitClosure(a)) for (const rhs of rules.get(b) ?? []) if (!(rhs.length === 1 && isNT(rhs[0]))) out.push(rhs)
    next2.set(a, dedupe(out))
  }
  rules = next2
  steps.push({ name: '3. Remove unit rules A → B (copy B’s rules up to A)', grammar: show(rules) })

  // TERM: terminals inside long rules get their own non-terminal
  const termNT = new Map<string, string>()
  const next3: Rules = new Map()
  const extra: [string, string[][]][] = []
  for (const [a, alts] of rules) {
    next3.set(
      a,
      alts.map((rhs) =>
        rhs.length < 2
          ? rhs
          : rhs.map((s) => {
              if (isNT(s)) return s
              if (!termNT.has(s)) {
                const name = fresh('T')
                termNT.set(s, name)
                rules.set(name, [])
                extra.push([name, [[s]]])
              }
              return termNT.get(s)!
            }),
      ),
    )
  }
  for (const [n, alts] of extra) next3.set(n, alts)
  rules = next3
  steps.push({ name: '4. Replace terminals in long rules with new non-terminals', grammar: show(rules) })

  // BIN: split rules longer than 2
  const next4: Rules = new Map()
  const added: [string, string[][]][] = []
  for (const [a, alts] of rules) {
    const out: string[][] = []
    for (const rhs of alts) {
      if (rhs.length <= 2) {
        out.push(rhs)
        continue
      }
      let head = a
      let rest = rhs
      while (rest.length > 2) {
        const name = fresh('X')
        rules.set(name, [])
        if (head === a) out.push([rest[0], name])
        else added.push([head, [[rest[0], name]]])
        head = name
        rest = rest.slice(1)
      }
      added.push([head, [rest]])
    }
    next4.set(a, out)
  }
  for (const [n, alts] of added) next4.set(n, [...(next4.get(n) ?? []), ...alts])
  rules = next4
  steps.push({ name: '5. Split rules with 3 or more symbols into chains of pairs', grammar: show(rules) })

  const unit: CNF['unit'] = []
  const pair: CNF['pair'] = []
  for (const [a, alts] of rules) for (const rhs of alts) (rhs.length === 1 ? unit.push({ a, t: rhs[0] }) : pair.push({ a, b: rhs[0], c: rhs[1] }))
  return { start, generatesEmpty, unit, pair, steps }
}

/** CYK: table[i][l] holds the non-terminals that generate w[i .. i+l). */
export function cyk(cnf: CNF, w: string): { accepted: boolean; table: Set<string>[][] } {
  const n = w.length
  if (n === 0) return { accepted: cnf.generatesEmpty, table: [] }
  const table: Set<string>[][] = Array.from({ length: n }, () => Array.from({ length: n + 1 }, () => new Set<string>()))
  for (let i = 0; i < n; i++) for (const { a, t } of cnf.unit) if (t === w[i]) table[i][1].add(a)
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len <= n; i++) {
      for (let k = 1; k < len; k++) {
        for (const { a, b, c } of cnf.pair) if (table[i][k].has(b) && table[i + k][len - k].has(c)) table[i][len].add(a)
      }
    }
  }
  return { accepted: table[0][n].has(cnf.start), table }
}

// ----------------------------------------------------------------------------- derivations and parse trees

export type Step = { nt: string; rule: number }
export type Tree = { sym: string; children: Tree[] }

/** Leftmost derivations of w, as lists of rule choices. Stops after `limit` derivations or when the search budget is spent. */
export function leftmostDerivations(g: Grammar, w: string, limit = 20, maxDepth = 40): Step[][] {
  const found: Step[][] = []
  let budget = 200000
  const go = (form: string[], steps: Step[]) => {
    if (found.length >= limit || budget-- <= 0 || steps.length > maxDepth) return
    const i = form.findIndex(isNT)
    const prefix = form.slice(0, i < 0 ? form.length : i).join('')
    if (!w.startsWith(prefix)) return
    if (i < 0) {
      if (prefix === w) found.push(steps)
      return
    }
    if (form.filter((s) => !isNT(s)).length > w.length) return
    g.rules[form[i]].forEach((rhs, k) => go([...form.slice(0, i), ...rhs, ...form.slice(i + 1)], [...steps, { nt: form[i], rule: k }]))
  }
  go([g.start], [])
  return found
}

export function treeFromSteps(g: Grammar, steps: Step[]): Tree {
  let at = 0
  const build = (sym: string): Tree => {
    if (!isNT(sym)) return { sym, children: [] }
    const step = steps[at++]
    const rhs = g.rules[sym][step.rule]
    return { sym, children: rhs.length ? rhs.map(build) : [{ sym: 'ε', children: [] }] }
  }
  return build(g.start)
}

export const treeYield = (t: Tree): string => (t.children.length ? t.children.map(treeYield).join('') : t.sym === 'ε' ? '' : t.sym)

/** Derivation as a list of sentential forms, e.g. S ⇒ aSb ⇒ aaSbb ⇒ aabb. */
export function sententialForms(g: Grammar, steps: Step[]): string[] {
  let form = [g.start]
  const out = [g.start]
  for (const { nt, rule } of steps) {
    const i = form.findIndex(isNT)
    void nt
    form = [...form.slice(0, i), ...g.rules[form[i]][rule], ...form.slice(i + 1)]
    out.push(form.length ? form.join('') : 'ε')
  }
  return out
}

export const GRAMMAR_EXAMPLES: Record<string, { name: string; text: string; note: string; sample: string }> = {
  anbn: { name: 'aⁿbⁿ', text: 'S -> aSb | ε', note: 'The classic non-regular language: matched pairs.', sample: 'aaabbb' },
  palindrome: { name: 'Palindromes', text: 'S -> aSa | bSb | a | b | ε', note: 'Palindromes over {a, b}: peel off matching ends.', sample: 'abbba' },
  parens: { name: 'Balanced parentheses', text: 'S -> (S)S | ε', note: 'Every string of balanced parentheses has exactly one parse tree.', sample: '(())()' },
  ambiguous: { name: 'Arithmetic (ambiguous)', text: 'E -> E+E | E*E | (E) | a', note: 'The textbook ambiguous grammar: a+a*a has two parse trees.', sample: 'a+a*a' },
  unambiguous: { name: 'Arithmetic (unambiguous)', text: 'E -> E+T | T\nT -> T*F | F\nF -> (E) | a', note: 'Layers for precedence and left recursion for associativity: one tree per string.', sample: 'a+a*a' },
}
