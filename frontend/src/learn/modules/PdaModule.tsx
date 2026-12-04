import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Automaton, { type AutomatonEdge } from '../components/Automaton'
import Stepper from '../components/Stepper'
import { Chips, InputTape, TextField, Verdict } from '../components/TheoryUI'
import { GRAMMAR_EXAMPLES, parseGrammar } from '../engines/cfg'
import { cfgToPda, PDA_EXAMPLES, pdaRun, ruleLabel, type PDA } from '../engines/pda'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('pushdown-automata')!
type PKey = keyof typeof PDA_EXAMPLES
const PKEYS = Object.keys(PDA_EXAMPLES) as PKey[]
const SAMPLE: Record<PKey, string> = { anbn: 'aaabbb', palindrome: 'abba', parens: '(()())', equal: 'abbaab' }
const NAMES: Record<PKey, string> = { anbn: 'aⁿbⁿ', palindrome: 'wwᴿ (even palindromes)', parens: 'balanced parentheses', equal: 'equal a’s and b’s' }

function Stack({ stack }: { stack: string }) {
  const cells = [...stack]
  return (
    <div className="inline-flex min-w-[3.5rem] flex-col items-stretch" aria-label={`Stack, top to bottom: ${cells.join(' ') || 'empty'}`}>
      <span className="mb-1 text-center text-xs text-muted">top</span>
      {cells.length === 0 && <span className="rounded border border-dashed border-line-strong px-3 py-1 text-center text-muted">empty</span>}
      {cells.map((c, i) => <span key={i} className={`border border-line-strong px-3 py-1 text-center font-mono ${i === 0 ? 'bg-brand-soft font-bold' : 'bg-surface'}`}>{c}</span>)}
    </div>
  )
}

function Runner() {
  const [k, setK] = useState<PKey>('anbn')
  const ex = PDA_EXAMPLES[k]
  const p = ex.pda
  const [w, setW] = useState(SAMPLE.anbn)
  const [step, setStep] = useState(0)
  const res = useMemo(() => pdaRun(p, w), [p, w])
  const bad = [...w].find((c) => !p.alphabet.includes(c))
  const trace = res.trace
  const last = trace ? trace.length - 1 : 0
  const i = Math.min(step, last)
  const cfg = trace ? trace[i] : null
  const edges: AutomatonEdge[] = p.rules.map((r) => ({ from: r.from, to: r.to, label: ruleLabel(r), hot: !!cfg && cfg.via === r }))
  const pick = (x: PKey) => { setK(x); setW(SAMPLE[x]); setStep(0) }

  return (
    <Card>
      <Chips label="Pushdown automaton" value={k} onChange={pick} options={PKEYS.map((x) => ({ key: x, label: NAMES[x] }))} />
      <p className="mt-2 text-sm text-soft">{ex.describe} Each arrow is labelled <strong className="text-ink">read, pop → push</strong> (ε means “nothing”). The stack starts with <strong className="text-ink">{p.initial}</strong>, and accepting means: input all read and in an accepting state.</p>
      <div className="mt-3"><Automaton states={p.states} start={p.start} accept={p.accept} edges={edges} active={cfg ? [cfg.state] : []} label={`Diagram of the pushdown automaton for ${NAMES[k]}`} width={680} height={k === 'palindrome' ? 260 : 220} /></div>
      <div className="mt-2"><TextField label={`Input over {${p.alphabet.join(', ')}}`} value={w} onChange={(v) => { setW(v); setStep(0) }} error={bad ? `“${bad}” is not in the alphabet.` : null} /></div>
      {!bad && (
        <div className="mt-3" aria-live="polite">
          {res.accepted && trace && cfg ? (
            <div className="space-y-3">
              <p className="text-sm text-soft">Some sequence of choices accepts. Here is the shortest one (nondeterminism means the machine may have tried others that died):</p>
              <div className="flex flex-wrap items-start gap-6">
                <Stack stack={cfg.stack} />
                <div className="space-y-2">
                  <InputTape text={w} pos={cfg.pos} />
                  <p className="text-sm text-soft">State <strong className="text-ink">{cfg.state}</strong>. {cfg.via ? <>Used <span className="font-mono text-ink">{ruleLabel(cfg.via)}</span> from {cfg.via.from}.</> : 'Start configuration.'}</p>
                </div>
              </div>
              <Stepper index={i} last={last} onChange={setStep} />
              {i === last && <Verdict ok />}
            </div>
          ) : (
            <p className="text-sm text-soft"><Verdict ok={false} /> No sequence of choices reaches an accepting configuration (explored {res.explored} configurations{res.truncated ? ', search limit reached' : ''}).</p>
          )}
        </div>
      )}
    </Card>
  )
}

function Converter() {
  const keys: (keyof typeof GRAMMAR_EXAMPLES)[] = ['anbn', 'palindrome', 'parens', 'unambiguous']
  const [gk, setGk] = useState<keyof typeof GRAMMAR_EXAMPLES>('anbn')
  const g = useMemo(() => parseGrammar(GRAMMAR_EXAMPLES[gk].text), [gk])
  const pda: PDA = useMemo(() => cfgToPda(g), [g])
  const [w, setW] = useState(GRAMMAR_EXAMPLES.anbn.sample)
  const tooLong = w.length > 10
  const res = useMemo(() => (tooLong ? null : pdaRun(pda, w)), [pda, w, tooLong])
  return (
    <Card>
      <Chips label="Grammar" value={gk} onChange={(x) => { setGk(x); setW(GRAMMAR_EXAMPLES[x].sample) }} options={keys.map((x) => ({ key: x, label: GRAMMAR_EXAMPLES[x].name }))} />
      <pre className="mt-3 whitespace-pre-wrap rounded-md bg-paper p-3 font-mono text-sm text-ink">{GRAMMAR_EXAMPLES[gk].text}</pre>
      <p className="mt-2 text-sm text-soft">The PDA has <strong className="text-ink">one state</strong> and puts the start variable on the stack. For each rule A → α it has the move “pop A, push α”. For each terminal a it has “read a, pop a”. It accepts by <em>empty stack</em>. The stack holds the not-yet-matched part of a leftmost derivation.</p>
      <ul className="mt-2 grid gap-x-6 font-mono text-sm text-soft sm:grid-cols-2">{pda.rules.map((r, i) => <li key={i}>{r.read === 'ε' ? 'ε' : r.read}, {r.pop} → {r.push || 'ε'}</li>)}</ul>
      <div className="mt-3"><TextField label="Input string (10 symbols or fewer)" value={w} onChange={setW} width="w-56" error={tooLong ? 'Too long for this demo.' : null} /></div>
      {res && (
        <div className="mt-3 text-sm text-soft" aria-live="polite">
          {res.accepted && res.trace ? (
            <>
              <p><Verdict ok /> Computation (each row is one step; the top of the stack is on the left):</p>
              <div className="mt-2 max-h-72 overflow-auto rounded-md border border-line">
                <table className="w-full border-collapse font-mono text-sm tabular-nums">
                  <thead className="sticky top-0 bg-surface text-left font-sans text-soft"><tr><th className="px-2 py-1">step</th><th className="px-2 py-1">unread input</th><th className="px-2 py-1">stack</th><th className="px-2 py-1">move</th></tr></thead>
                  <tbody>{res.trace.map((c, i) => <tr key={i}><td className="border-t border-line px-2 py-0.5">{i}</td><td className="border-t border-line px-2 py-0.5">{w.slice(c.pos) || 'ε'}</td><td className="border-t border-line px-2 py-0.5 text-ink">{c.stack || 'ε (empty)'}</td><td className="border-t border-line px-2 py-0.5 text-soft">{c.via ? ruleLabel(c.via) : '—'}</td></tr>)}</tbody>
                </table>
              </div>
            </>
          ) : <p><Verdict ok={false} /> No sequence of choices empties the stack exactly when the input ends.</p>}
        </div>
      )}
    </Card>
  )
}

export default function PdaModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="Adding memory: the stack">
        <Prose>
          <p>
            A finite automaton cannot recognise aⁿbⁿ: it would need to count the a’s, and counting needs unbounded memory. A <strong>pushdown automaton</strong> (PDA) is an NFA with a <strong>stack</strong>: unbounded memory that can only be accessed at the top (last in, first out). The stack is exactly the right amount of power for matching pairs, nested structure and recursion.
          </p>
          <p>
            Formally a PDA is (Q, Σ, Γ, δ, q₀, Z₀, F), with a stack alphabet Γ and initial stack symbol Z₀. A transition <strong>(q, a, X) → (r, γ)</strong>, drawn as <em>a, X → γ</em>, means: in state q, reading input a (or ε, reading nothing), with X on top of the stack, move to state r, pop X and push the string γ (its first symbol ends up on top). Popping and pushing can both be ε. The PDA is nondeterministic, so several transitions can apply, and the machine accepts if <em>some</em> computation succeeds. There are two standard notions of acceptance, <strong>by final state</strong> and <strong>by empty stack</strong>, and they recognise the same class of languages.
          </p>
          <p>
            The main theorem: <strong>a language is context-free if and only if some PDA recognises it.</strong> Nondeterminism is essential here, unlike for finite automata: even-length palindromes wwᴿ need the machine to <em>guess</em> where the middle is, and no deterministic PDA can do it. So deterministic PDAs recognise a strictly smaller class.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: watch the stack">
        <Runner />
      </Section>

      <Section title="From a grammar to a PDA">
        <Converter />
      </Section>

      <Section title="Pitfalls and facts">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Where the stack stops being enough">
            <p>A PDA has one stack, so it cannot compare three quantities: { '{aⁿbⁿcⁿ}' } and { '{ww}' } are not context-free (this is shown with a pumping lemma for CFLs). Context-free languages are closed under union, concatenation and star, but <em>not</em> under intersection or complement (aⁿbⁿc* ∩ a*bⁿcⁿ = aⁿbⁿcⁿ).</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Forgetting the bottom-of-stack marker (Z) so you cannot tell when the stack is empty. Reading input when you should have used an ε-move (stack-only moves often need ε). Pushing in the wrong order: the first character of the pushed string is the new top. Expecting a deterministic PDA to be as powerful as a nondeterministic one.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion number={1} prompt={<>Which language needs a stack (no finite automaton recognises it)?</>} options={['aⁿbⁿ', 'a*b*', 'strings of even length', 'strings ending in ab']} answer={0} hint="Which one requires counting without a bound?" explain={<>aⁿbⁿ needs unbounded counting. The other three are regular.</>} />
          <NumberQuestion number={2} prompt={<>With the aⁿbⁿ PDA above (the stack starts with Z), what is the greatest stack height, counting Z, while accepting aaabbb?</>} answer={4} hint="Z plus one A for each a." explain={<>Reading aaa pushes three A’s on top of Z, so the maximum height is 1 + 3 = 4. Reading bbb pops them again.</>} />
          <ChoiceQuestion number={3} prompt={<>Why does a PDA for wwᴿ (even palindromes) need nondeterminism?</>} options={['It must guess where the middle of the string is', 'It must guess the length of w', 'It cannot read the input twice', 'It needs two stacks']} answer={0} hint="When should it stop pushing and start popping?" explain={<>A PDA reads left to right and cannot know when it has reached the midpoint, so it guesses (an ε-move from the “push” phase to the “pop” phase) and accepts if some guess works.</>} />
          <NumberQuestion number={4} prompt={<>The grammar-to-PDA construction is applied to S → aSb | ε. How many transitions does the one-state PDA have?</>} answer={4} hint="One per rule, plus one per terminal." explain={<>Two rules (S → aSb and S → ε) and two terminals (a and b, each “read x, pop x”): 2 + 2 = 4.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
