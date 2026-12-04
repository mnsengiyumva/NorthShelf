import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Automaton, { dfaEdges, nfaEdges } from '../components/Automaton'
import Stepper from '../components/Stepper'
import { Chips, InputTape, TextField, Verdict } from '../components/TheoryUI'
import { epsClosure, nfaMove, NFA_EXAMPLES, nfaRun, subsetConstruction } from '../engines/automata'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('nfa-epsilon')!
type Key = keyof typeof NFA_EXAMPLES
const KEYS = Object.keys(NFA_EXAMPLES) as Key[]
const SAMPLES: Record<Key, string> = { endsAb: 'abaab', third1: '0110', epsilon: 'aabbcc', abOrAbb: 'bab' }

function Runner({ k, setK }: { k: Key; setK: (k: Key) => void }) {
  const ex = NFA_EXAMPLES[k]
  const n = ex.nfa
  const [text, setText] = useState(SAMPLES[k])
  const [step, setStep] = useState(0)
  const run = useMemo(() => nfaRun(n, text), [n, text])
  const valid = run.invalid === null
  const last = run.steps.length - 1
  const i = Math.min(step, last)
  const cur = run.steps[i]
  const prev = i > 0 ? run.steps[i - 1] : []
  const moved = i > 0 ? nfaMove(n, prev, text[i - 1]) : []
  const closed = i > 0 ? cur : epsClosure(n, [n.start])
  const done = i === last
  const pick = (key: Key) => { setK(key); setText(SAMPLES[key]); setStep(0) }
  const set = (s: string[]) => (s.length ? `{${s.join(', ')}}` : '∅')

  return (
    <Card>
      <Chips label="Machine" value={k} onChange={pick} options={KEYS.map((x) => ({ key: x, label: NFA_EXAMPLES[x].nfa.name ?? x }))} />
      <p className="mt-2 text-sm text-soft">{ex.describe}</p>
      <div className="mt-3"><TextField label={`Input string over {${n.alphabet.join(', ')}}`} value={text} onChange={(v) => { setText(v); setStep(0) }} error={valid ? null : `“${run.invalid}” is not in the alphabet.`} /></div>
      <div className="mt-3"><Automaton states={n.states} start={n.start} accept={n.accept} edges={nfaEdges(n)} active={valid ? cur : []} label={`Diagram of the NFA ${n.name}`} /></div>
      {valid && (
        <div className="mt-2 space-y-3">
          <InputTape text={text} pos={i} />
          <Stepper index={i} last={last} onChange={setStep} />
          <p className="text-sm tabular-nums text-soft" aria-live="polite">
            {i === 0 ? <>Start: ε-closure of {'{'}{n.start}{'}'} = <strong className="text-ink">{set(closed)}</strong>.</> : <>Read <strong className="text-ink">{text[i - 1]}</strong>. From {set(prev)} the arrows labelled {text[i - 1]} lead to {set(moved)}; adding everything reachable by ε-moves gives <strong className="text-ink">{set(closed)}</strong>.</>}{' '}
            {done && <>The input has ended and {cur.some((s) => n.accept.includes(s)) ? <>the set contains an accepting state.</> : <>no accepting state is in the set.</>} <Verdict ok={run.accepted} /></>}
          </p>
          {cur.length === 0 && <p className="text-sm text-warn">The set is empty: every thread has died, so no continuation can accept.</p>}
        </div>
      )}
    </Card>
  )
}

function Subset({ k }: { k: Key }) {
  const n = NFA_EXAMPLES[k].nfa
  const { dfa, subsets } = useMemo(() => subsetConstruction(n), [n])
  return (
    <Card>
      <p className="text-sm text-soft">Machine: <strong className="text-ink">{n.name}</strong>. Each DFA state is a <em>set</em> of NFA states. Start from the ε-closure of the start state, and for each symbol compute where the whole set can go (then take the ε-closure). Only reachable sets are built.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-sm tabular-nums">
          <caption className="sr-only">Subset construction table</caption>
          <thead><tr className="text-left text-soft"><th className="border border-line px-2 py-1">DFA state</th>{n.alphabet.map((c) => <th key={c} className="border border-line px-2 py-1">on {c}</th>)}<th className="border border-line px-2 py-1">accepting?</th></tr></thead>
          <tbody>
            {dfa.states.map((s) => (
              <tr key={s}>
                <th className="border border-line px-2 py-1 text-left font-medium text-ink">{s === dfa.start ? '→ ' : ''}{s}</th>
                {n.alphabet.map((c) => <td key={c} className="border border-line px-2 py-1">{dfa.delta[s][c]}</td>)}
                <td className="border border-line px-2 py-1">{dfa.accept.includes(s) ? 'yes ★' : 'no'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-soft" aria-live="polite">The NFA has <strong className="text-ink">{n.states.length}</strong> states; the equivalent DFA has <strong className="text-ink">{dfa.states.length}</strong> (the worst case is 2<sup>{n.states.length}</sup> = {2 ** n.states.length}). A DFA state accepts when its set contains an accepting NFA state: for example {dfa.accept[0] ?? '—'} = {subsets[dfa.accept[0]]?.join(', ')}.</p>
      <div className="mt-2"><Automaton states={dfa.states} start={dfa.start} accept={dfa.accept} edges={dfaEdges(dfa)} label={`The DFA built from ${n.name}`} /></div>
    </Card>
  )
}

export default function NfaModule() {
  const [k, setK] = useState<Key>('endsAb')
  return (
    <ModuleShell meta={meta}>
      <Section title="Nondeterminism: more than one choice at a time">
        <Prose>
          <p>
            In a <strong>nondeterministic finite automaton</strong> (NFA) a state may have several arrows for the same symbol, or none. The transition function becomes <strong>δ : Q × Σ → 𝒫(Q)</strong>, returning a <em>set</em> of next states. The NFA accepts w if <em>at least one</em> sequence of choices ends in an accepting state. There are two equivalent ways to picture this: the machine <em>guesses</em> the right choice (a lucky oracle), or it runs <em>all threads in parallel</em> and accepts if any thread survives to an accepting state.
          </p>
          <p>
            An <strong>ε-NFA</strong> also allows <strong>ε-transitions</strong>: free moves that consume no input. The <strong>ε-closure</strong> of a state set S is everything reachable from S using only ε-arrows, including S itself. To step an ε-NFA on symbol a from the set S, take the arrows labelled a from every state in S, then take the ε-closure of the result. Start from the ε-closure of {'{q₀}'}.
          </p>
          <p>
            Nondeterminism is a <em>convenience</em>, not extra power: every NFA has an equivalent DFA. The key insight is that the set of states a human would track while simulating the NFA is itself a perfectly good deterministic state. That is the <strong>subset construction</strong>.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: follow all the threads at once">
        <Runner k={k} setK={setK} />
      </Section>

      <Section title="The subset construction, and why it can blow up">
        <Prose>
          <p>
            If the NFA has n states, the DFA has at most 2ⁿ states (one per subset). That bound is sometimes tight: “the third symbol from the end is 1” needs 4 NFA states but any DFA needs 2³ = 8, because the DFA has to remember the last three symbols. Switch the machine above to that one and look at the table below.
          </p>
        </Prose>
        <Subset k={k} />
      </Section>

      <Section title="Pitfalls">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Closure comes both before and after" tone="warn">
            <p>In an ε-NFA, always start from the ε-closure of the start state, and apply the ε-closure again after every symbol. Forgetting the first closure is the most common reason a hand-simulation rejects a string it should accept.</p>
          </Note>
          <Note title="An empty set is a real DFA state" tone="warn">
            <p>If every thread dies the subset is ∅. In the DFA this is the trap (dead) state: it loops to itself on every symbol and is never accepting. It still counts toward the number of states.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>In the “a*b*c* with ε-moves” NFA (p →ε q →ε r), how many states are in the ε-closure of {'{p}'}?</>} answer={3} hint="Follow ε-arrows as far as they go." explain={<>From p we reach q, and from q we reach r, so the closure is {'{p, q, r}'}: 3 states.</>} />
          <NumberQuestion number={2} prompt={<>An NFA has 5 states. What is the largest number of states the subset-construction DFA can have?</>} answer={32} hint="One DFA state per subset of the NFA’s states." explain={<>There are 2⁵ = 32 subsets (including the empty set).</>} />
          <ChoiceQuestion number={3} prompt={<>Which statement is true?</>} options={['Every NFA has an equivalent DFA', 'NFAs recognise some languages that no DFA can', 'ε-NFAs are strictly more powerful than NFAs', 'The subset construction never increases the number of states']} answer={0} hint="Think about what the subset construction proves." explain={<>The subset construction turns any NFA (even with ε-moves) into a DFA. The three machine types recognise exactly the regular languages, though the DFA may need exponentially many states.</>} />
          <NumberQuestion number={4} prompt={<>How many binary strings of length 3 does the NFA for “the third symbol from the end is 1” accept?</>} answer={4} hint="With length 3, the third symbol from the end is the first symbol." explain={<>The first symbol must be 1 and the other two are free: 1xx gives 2 × 2 = 4 strings.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
