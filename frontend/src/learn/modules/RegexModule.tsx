import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Automaton, { dfaEdges, nfaEdges } from '../components/Automaton'
import { Chips, TextField, Verdict } from '../components/TheoryUI'
import { allStrings, dfaAccepts, DFA_EXAMPLES, minimizeDFA, nfaAccepts, subsetConstruction, type DFA } from '../engines/automata'
import { dfaToRegex, matches, parseRegex, REGEX_EXAMPLES, show, symbolsOf, thompson } from '../engines/regex'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('regular-expressions')!

const rename = (d: DFA, prefix: string): DFA => {
  const m = Object.fromEntries(d.states.map((s, i) => [s, `${prefix}${i}`]))
  return { ...d, states: d.states.map((s) => m[s]), start: m[d.start], accept: d.accept.map((s) => m[s]), delta: Object.fromEntries(d.states.map((s) => [m[s], Object.fromEntries(d.alphabet.map((c) => [c, m[d.delta[s][c]]]))])) }
}

function Builder() {
  const [src, setSrc] = useState(REGEX_EXAMPLES[0].re)
  const [text, setText] = useState('babb')
  const built = useMemo(() => {
    try {
      const re = parseRegex(src)
      const alphabet = symbolsOf(re).length ? symbolsOf(re) : ['a']
      const t = thompson(re, alphabet)
      const sub = subsetConstruction(t.nfa)
      const min = minimizeDFA(sub.dfa)
      return { re, alphabet, t, sub, min, error: null as string | null }
    } catch (e) {
      return { error: (e as Error).message }
    }
  }, [src])

  return (
    <Card>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Examples">
        {REGEX_EXAMPLES.map((e) => (
          <button key={e.re} type="button" aria-pressed={src === e.re} onClick={() => setSrc(e.re)} className={`rounded-md border px-3 py-1.5 font-mono text-sm ${src === e.re ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface hover:bg-brand-soft'}`}>{e.re}</button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-start gap-4">
        <TextField label="Regular expression  ( | union,  * star,  ( ) grouping,  ε empty string,  ∅ empty set )" value={src} onChange={setSrc} error={built.error} width="w-80" />
        <TextField label="Test string" value={text} onChange={setText} width="w-48" />
      </div>
      {'re' in built && built.re && (
        <div className="mt-4 space-y-4">
          <p className="text-sm text-soft">{REGEX_EXAMPLES.find((e) => e.re === src)?.note ?? 'Your own expression.'}</p>
          {(() => {
            const bad = [...text].find((c) => !built.alphabet.includes(c))
            if (bad) return <p className="text-sm text-warn">The test string uses “{bad}”, which is not in the expression’s alphabet {'{'}{built.alphabet.join(', ')}{'}'}.</p>
            const a = matches(built.re, text)
            const b = nfaAccepts(built.t.nfa, text)
            return (
              <p className="flex flex-wrap items-center gap-3 text-sm text-soft" aria-live="polite">
                <span>“{text || 'ε'}”: <Verdict ok={a} yes="Matches" no="No match" /></span>
                <span className="text-xs text-muted">(the ε-NFA below agrees: {b === a ? 'yes' : 'NO — please report this'})</span>
              </p>
            )
          })()}
          <p className="text-sm text-soft">Shortest strings in the language: {allStrings(built.alphabet, 6).filter((w) => matches(built.re, w)).slice(0, 10).map((w) => w || 'ε').join(', ') || 'none (the language is empty)'}, …</p>

          <div>
            <h3 className="font-display text-lg font-semibold text-ink">1. Thompson construction: regular expression → ε-NFA</h3>
            <p className="mt-1 text-sm text-soft">Every operator becomes a small machine with one entrance and one exit, glued with ε-arrows. Result: <strong className="text-ink">{built.t.nfa.states.length} states</strong> (never more than twice the length of the expression).</p>
            <Automaton states={built.t.nfa.states} start={built.t.nfa.start} accept={built.t.nfa.accept} edges={nfaEdges(built.t.nfa)} layout="grid" label="Thompson ε-NFA" />
            <details className="mt-1 text-sm text-soft"><summary className="cursor-pointer text-ink">How it was built, in order</summary><ol className="mt-1 list-decimal space-y-0.5 pl-5">{built.t.steps.map((s, i) => <li key={i}>{s}</li>)}</ol></details>
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold text-ink">2. ε-NFA → DFA → minimal DFA</h3>
            <p className="mt-1 text-sm text-soft" aria-live="polite">Subset construction gives a DFA with <strong className="text-ink">{built.sub.dfa.states.length}</strong> states; minimizing it leaves <strong className="text-ink">{built.min.dfa.states.length}</strong>. The minimal DFA is unique, so two expressions describe the same language exactly when their minimal DFAs are the same machine.</p>
            {(() => {
              const m = rename(built.min.dfa, 'm')
              return <Automaton states={m.states} start={m.start} accept={m.accept} edges={dfaEdges(m)} label="Minimal DFA" />
            })()}
          </div>
        </div>
      )}
    </Card>
  )
}

function Eliminate() {
  const keys = Object.keys(DFA_EXAMPLES) as (keyof typeof DFA_EXAMPLES)[]
  const [k, setK] = useState<keyof typeof DFA_EXAMPLES>('endsAb')
  const ex = DFA_EXAMPLES[k]
  const res = useMemo(() => dfaToRegex(ex.dfa), [ex])
  const ok = useMemo(() => allStrings(ex.dfa.alphabet, 8).every((w) => matches(res.re, w) === dfaAccepts(ex.dfa, w)), [ex, res])
  return (
    <Card>
      <Chips label="DFA" value={k} onChange={setK} options={keys.map((x) => ({ key: x, label: DFA_EXAMPLES[x].dfa.name ?? x }))} />
      <div className="mt-3"><Automaton states={ex.dfa.states} start={ex.dfa.start} accept={ex.dfa.accept} edges={dfaEdges(ex.dfa)} label={`DFA ${ex.dfa.name}`} /></div>
      <p className="text-sm text-soft">Add a new start and a new accept state, then remove the original states one by one. Each removal rewires every path <em>through</em> the removed state p into a single arrow labelled (in → p) (loop at p)* (p → out). Order of removal: {ex.dfa.states.join(', ')}.</p>
      <ol className="mt-2 space-y-1 text-sm">{res.log.map((l) => <li key={l.removed} className="text-soft">Remove <strong className="text-ink">{l.removed}</strong>: start → accept is now <code className="break-all rounded bg-paper px-1 font-mono text-ink">{l.result}</code></li>)}</ol>
      <p className="mt-3 text-sm text-soft">Result: <code className="break-all rounded bg-paper px-2 py-0.5 font-mono text-ink">{show(res.re)}</code></p>
      <p className="mt-1 text-xs text-muted">Check: this expression and the DFA agree on all {allStrings(ex.dfa.alphabet, 8).length} strings up to length 8: {ok ? '✓' : '✗'}. The result is correct but rarely pretty: state elimination does not simplify beyond the obvious identities.</p>
    </Card>
  )
}

export default function RegexModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="Regular expressions: a language for describing languages">
        <Prose>
          <p>
            A regular expression describes a set of strings using three operations on top of single symbols. The base cases are a symbol a (the language {'{a}'}), <strong>ε</strong> (the language {'{ε}'}, containing only the empty string) and <strong>∅</strong> (the empty language, containing no strings at all). From expressions R and S we build:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Union</strong> R | S: strings of R or of S. (Many textbooks write R + S or R ∪ S; here it is a vertical bar so that + is free for you to read it either way.)</li>
            <li><strong>Concatenation</strong> RS: a string of R followed by a string of S.</li>
            <li><strong>Kleene star</strong> R*: zero or more strings of R, concatenated. In particular ε ∈ R* always.</li>
          </ul>
          <p>
            Precedence, from tightest to loosest: <strong>star, concatenation, union</strong>. So ab*|c means (a(b*))|c. The central result is <strong>Kleene’s theorem</strong>: a language is described by a regular expression if and only if some DFA (equivalently NFA, ε-NFA) recognises it. The two halves are constructions: <em>Thompson’s construction</em> (regex → ε-NFA) and <em>state elimination</em> (DFA → regex). Both are below.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: from expression to machine">
        <Builder />
      </Section>

      <Section title="The other direction: DFA → regular expression">
        <Eliminate />
      </Section>

      <Section title="Useful identities and pitfalls">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Identities worth knowing">
            <p>R∅ = ∅R = ∅ · Rε = εR = R · R|∅ = R · ∅* = ε · (R*)* = R* · (R|S)* = (R*S*)* = (R*|S*)* · R(SR)* = (RS)*R. They are what a simplifier uses to keep the output of state elimination readable.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Confusing ε (the string with no symbols) with ∅ (no strings at all): ∅* = {'{ε}'} but ∅ concatenated with anything is ∅. Writing a*|b* when you mean (a|b)* (the first has no string containing both a and b). Forgetting that star needs parentheses to repeat more than one symbol: ab* ≠ (ab)*.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion number={1} prompt={<>Which regular expression describes the strings over {'{a, b}'} that <em>contain</em> the substring ab?</>} options={['(a|b)*ab(a|b)*', 'a*b*', '(ab)*', '(a|b)ab']} answer={0} hint="Anything, then ab, then anything." explain={<>(a|b)*ab(a|b)* allows any prefix and suffix around one ab. a*b* is “all a’s then all b’s”; (ab)* is only repeated ab; (a|b)ab is exactly three symbols.</>} />
          <NumberQuestion number={2} prompt={<>How many states does Thompson’s construction give for the expression a|b? (Each symbol: 2 states; union adds a new start and a new accept.)</>} answer={6} hint="2 + 2 + 2." explain={<>a gives 2 states, b gives 2 states, and the union adds a fresh start and a fresh accept state: 6 in total. Try it in the box above.</>} />
          <ChoiceQuestion number={3} prompt={<>What language does the expression ∅* describe?</>} options={['{ε}', '∅', 'Every string', '{∅}']} answer={0} hint="Star means zero or more copies." explain={<>Zero copies of anything is the empty string, so ∅* = {'{ε}'}. This is why star always contains ε.</>} />
          <ChoiceQuestion number={4} prompt={<>Which expression is <em>not</em> equivalent to (a|b)*?</>} options={['(a*b*)*', '(a*|b*)*', 'a*|b*', '(a|b)*(a|b)*']} answer={2} hint="Test the string ab on each." explain={<>a*|b* contains no string with both letters, such as ab. The others all allow any mixture of a’s and b’s.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
