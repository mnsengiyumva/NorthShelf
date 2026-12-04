import { useMemo, useState, type ReactElement } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import { Chips, TextField, Verdict } from '../components/TheoryUI'
import { cyk, GRAMMAR_EXAMPLES, isNT, leftmostDerivations, parseGrammar, sententialForms, toCNF, treeFromSteps, type Tree } from '../engines/cfg'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('context-free-grammars')!
type GKey = keyof typeof GRAMMAR_EXAMPLES
const GKEYS = Object.keys(GRAMMAR_EXAMPLES) as GKey[]

type Placed = { sym: string; x: number; y: number; kids: Placed[] }
function layout(t: Tree): { root: Placed; leaves: number; depth: number } {
  let leaf = 0
  let depth = 0
  const go = (n: Tree, d: number): Placed => {
    depth = Math.max(depth, d)
    if (!n.children.length) return { sym: n.sym, x: leaf++, y: d, kids: [] }
    const kids = n.children.map((c) => go(c, d + 1))
    return { sym: n.sym, x: (kids[0].x + kids[kids.length - 1].x) / 2, y: d, kids }
  }
  const root = go(t, 0)
  return { root, leaves: Math.max(leaf, 1), depth }
}

function TreeSvg({ tree }: { tree: Tree }) {
  const { root, leaves, depth } = layout(tree)
  const gx = 38
  const gy = 52
  const W = leaves * gx + 40
  const H = (depth + 1) * gy + 30
  const X = (x: number) => 28 + x * gx
  const Y = (y: number) => 26 + y * gy
  const draw = (n: Placed, key: string): ReactElement[] => [
    ...n.kids.map((k, i) => <line key={`${key}-${i}-l`} x1={X(n.x)} y1={Y(n.y)} x2={X(k.x)} y2={Y(k.y)} className="stroke-line-strong" strokeWidth="1.4" />),
    ...n.kids.flatMap((k, i) => draw(k, `${key}-${i}`)),
    <g key={`${key}-n`}>
      <circle cx={X(n.x)} cy={Y(n.y)} r="14" className={isNT(n.sym) ? 'fill-brand-soft stroke-brand' : n.sym === 'ε' ? 'fill-surface stroke-line' : 'fill-ok-soft stroke-ok'} strokeWidth="1.5" />
      <text x={X(n.x)} y={Y(n.y) + 4.5} textAnchor="middle" fontSize="14" fontWeight="600" className="fill-ink">{n.sym}</text>
    </g>,
  ]
  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} width={Math.max(W, 260)} role="img" aria-label="Parse tree">{draw(root, 'r')}</svg>
    </div>
  )
}

function Lab() {
  const [gk, setGk] = useState<GKey>('ambiguous')
  const [text, setText] = useState(GRAMMAR_EXAMPLES.ambiguous.text)
  const [w, setW] = useState(GRAMMAR_EXAMPLES.ambiguous.sample)
  const [which, setWhich] = useState(0)
  const parsed = useMemo(() => {
    try { return { g: parseGrammar(text), error: null as string | null } } catch (e) { return { g: null, error: (e as Error).message } }
  }, [text])
  const tooLong = w.length > 14
  const ders = useMemo(() => (parsed.g && !tooLong ? leftmostDerivations(parsed.g, w, 20) : []), [parsed.g, w, tooLong])
  const cnf = useMemo(() => (parsed.g ? toCNF(parsed.g) : null), [parsed.g])
  const cy = useMemo(() => (cnf && !tooLong ? cyk(cnf, w) : null), [cnf, w, tooLong])
  const idx = Math.min(which, Math.max(ders.length - 1, 0))
  const pick = (k: GKey) => { setGk(k); setText(GRAMMAR_EXAMPLES[k].text); setW(GRAMMAR_EXAMPLES[k].sample); setWhich(0) }

  return (
    <Card>
      <Chips label="Grammar" value={gk} onChange={pick} options={GKEYS.map((k) => ({ key: k, label: GRAMMAR_EXAMPLES[k].name }))} />
      <p className="mt-2 text-sm text-soft">{GRAMMAR_EXAMPLES[gk].note}</p>
      <div className="mt-3 grid gap-4 md:grid-cols-[1fr_auto]">
        <label className="block text-sm text-soft">Grammar (capital letters are non-terminals; the first rule’s left side is the start symbol; use ε for the empty string)
          <textarea value={text} onChange={(e) => { setText(e.target.value); setWhich(0) }} rows={4} spellCheck={false} aria-invalid={!!parsed.error} className="mt-1 block w-full rounded-md border border-line-strong bg-surface px-3 py-2 font-mono text-ink focus:border-brand focus:outline-none" />
          {parsed.error && <span role="alert" className="mt-1 block text-xs text-warn">{parsed.error}</span>}
        </label>
        <TextField label="String to parse" value={w} onChange={(v) => { setW(v); setWhich(0) }} width="w-56" error={tooLong ? 'Keep it to 14 symbols or fewer.' : null} />
      </div>

      {parsed.g && cy && (
        <div className="mt-4 space-y-4">
          <p className="flex flex-wrap items-center gap-3 text-sm text-soft" aria-live="polite">
            CYK says: <Verdict ok={cy.accepted} yes="In the language" no="Not in the language" />
            {ders.length > 0 && <span>Leftmost derivations found: <strong className="text-ink">{ders.length}{ders.length >= 20 ? '+' : ''}</strong> {ders.length > 1 ? <span className="font-semibold text-warn">: ambiguous for this string</span> : <span>(a unique parse tree)</span>}</span>}
          </p>
          {ders.length > 1 && <Chips label="Which derivation" value={String(idx)} onChange={(v) => setWhich(Number(v))} options={ders.slice(0, 6).map((_, i) => ({ key: String(i), label: `Derivation ${i + 1}` }))} />}
          {ders.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold text-ink">Leftmost derivation</p>
                <ol className="mt-1 space-y-0.5 font-mono text-sm text-soft">
                  {sententialForms(parsed.g, ders[idx]).map((f, i) => <li key={i}>{i === 0 ? '' : '⇒ '}<span className="text-ink">{f}</span></li>)}
                </ol>
              </div>
              <div>
                <p className="text-sm font-semibold text-ink">Parse tree</p>
                <TreeSvg tree={treeFromSteps(parsed.g, ders[idx])} />
              </div>
            </div>
          )}
          {cy.accepted && ders.length === 0 && <p className="text-sm text-soft">The derivation search gave up (the grammar is too ambiguous or nullable for the small search budget), but CYK still decides membership.</p>}

          <div>
            <h3 className="font-display text-lg font-semibold text-ink">Chomsky normal form (every rule is A → BC or A → a)</h3>
            <div className="mt-1 space-y-1">
              {cnf!.steps.map((s, i) => (
                <details key={i} className="rounded-md border border-line px-3 py-1.5 text-sm" open={i === cnf!.steps.length - 1}>
                  <summary className="cursor-pointer text-ink">{s.name}</summary>
                  <pre className="mt-1 whitespace-pre-wrap font-mono text-soft">{s.grammar}</pre>
                </details>
              ))}
            </div>
          </div>

          {w.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-semibold text-ink">CYK table</h3>
              <p className="mt-1 text-sm text-soft">Cell (start, length) lists the non-terminals that generate that substring. Row 1 handles single symbols; each longer cell tries every split into two shorter cells. The string is in the language if the start symbol <strong className="text-ink">{cnf!.start}</strong> appears in the top cell.</p>
              <div className="mt-2 overflow-x-auto">
                <table className="border-collapse text-center text-sm">
                  <caption className="sr-only">CYK table</caption>
                  <thead><tr><th className="p-1 text-soft">length ↓ / start →</th>{[...w].map((c, i) => <th key={i} className="border border-line px-2 py-1 font-mono text-ink">{c}<span className="ml-1 text-xs text-muted">{i + 1}</span></th>)}</tr></thead>
                  <tbody>
                    {[...Array(w.length).keys()].map((li) => {
                      const len = w.length - li
                      return (
                        <tr key={len}>
                          <th className="border border-line px-2 py-1 text-left text-soft">{len}</th>
                          {[...w].map((_, i) => i + len > w.length ? <td key={i} className="border border-transparent" /> : <td key={i} className={`border border-line px-2 py-1 font-mono ${len === w.length && cy.table[0][len].has(cnf!.start) ? 'bg-ok-soft font-bold text-ok' : ''}`}>{[...cy.table[i][len]].join(' ') || '·'}</td>)}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

export default function CfgModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="Grammars: describing languages by generating them">
        <Prose>
          <p>
            A <strong>context-free grammar</strong> (CFG) is a tuple (V, Σ, R, S): variables (non-terminals) V, terminals Σ, rules R of the form A → α (one variable on the left, any string of variables and terminals on the right), and a start variable S. A <strong>derivation</strong> starts from S and repeatedly replaces a variable using a rule, written S ⇒ α₁ ⇒ α₂ ⇒ … ⇒ w. The <strong>language</strong> of the grammar is the set of terminal strings derivable from S. A language is <strong>context-free</strong> (CFL) if some CFG generates it. Every regular language is context-free, but aⁿbⁿ is context-free and not regular: the rule S → aSb counts matched pairs.
          </p>
          <p>
            A derivation can be drawn as a <strong>parse tree</strong>: the root is S, each internal node is a variable whose children are the right-hand side of the rule used, and the leaves, read left to right, spell the string. Many derivations share one tree (they just expand variables in different orders), so we usually fix a <strong>leftmost derivation</strong>, which always expands the leftmost variable. A string has exactly one leftmost derivation per parse tree. A grammar is <strong>ambiguous</strong> if some string has two different parse trees (equivalently, two leftmost derivations). Ambiguity matters for compilers: the tree gives the meaning, so a+a*a must not be parsed both as (a+a)*a and a+(a*a).
          </p>
          <p>
            <strong>Chomsky normal form</strong> (CNF) restricts every rule to A → BC or A → a (plus S → ε if ε is in the language, with S not on any right-hand side). Every CFG can be converted: add a new start, remove ε-rules, remove unit rules, give terminals in long rules their own variables, and split long rules into pairs. In CNF every parse tree is binary, which makes the <strong>CYK algorithm</strong> possible: a dynamic program over substrings that decides w ∈ L(G) in O(|w|³·|G|) time.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: derive, parse and convert">
        <Lab />
      </Section>

      <Section title="Pitfalls">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Fixing ambiguity" tone="warn">
            <p>You cannot detect ambiguity automatically in general (it is undecidable), but you can often remove it by <em>layering</em>: E → E+T | T, T → T*F | F, F → (E) | a forces * to bind tighter than + and makes + left-associative. Compare the two arithmetic grammars above on a+a*a. Some context-free languages are <em>inherently</em> ambiguous: every grammar for them is ambiguous.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Applying a rule to the wrong variable, or to a substring that is not a single variable (the left side must be one variable, hence “context-free”). Confusing leftmost derivations with parse trees. In CNF conversion: removing ε-rules before unit rules loses strings if you forget to add the shortened copies; removing unit rules must copy the target’s rules upward.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>How many strings of length at most 6 does the grammar S → aSb | ε generate?</>} answer={4} hint="List them: ε, ab, …" explain={<>It generates aⁿbⁿ: ε, ab, aabb, aaabbb (lengths 0, 2, 4, 6). That is 4 strings.</>} />
          <NumberQuestion number={2} prompt={<>In E → E+E | E*E | (E) | a, how many different parse trees does a+a+a have?</>} answer={2} hint="Group (a+a)+a or a+(a+a)." explain={<>Two groupings of three operands: (a+a)+a and a+(a+a). In general n operands give a Catalan number of trees.</>} />
          <ChoiceQuestion number={3} prompt={<>A grammar is in Chomsky normal form when every rule has the shape…</>} options={['A → BC or A → a', 'A → aB or A → a', 'A → α with |α| ≤ 3', 'A → a, with no variables at all']} answer={0} hint="Binary trees." explain={<>CNF allows only two variables on the right (A → BC) or one terminal (A → a), apart from S → ε. Rules like A → aB are right-linear, not CNF.</>} />
          <NumberQuestion number={4} prompt={<>For a string of length 6, how many cells does the CYK table contain (all lengths 1 to 6)?</>} answer={21} hint="6 + 5 + 4 + 3 + 2 + 1." explain={<>There are n cells of length 1, n − 1 of length 2, …, 1 of length n: n(n + 1)/2 = 21 for n = 6. Each cell tries up to n − 1 splits, giving O(n³) work.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
