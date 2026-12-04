import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Automaton, { dfaEdges } from '../components/Automaton'
import Stepper from '../components/Stepper'
import { Chips, InputTape, TextField, Verdict } from '../components/TheoryUI'
import { allStrings, complementDFA, DFA_EXAMPLES, dfaRun, productDFA } from '../engines/automata'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('dfa')!
type Key = keyof typeof DFA_EXAMPLES
const KEYS = Object.keys(DFA_EXAMPLES) as Key[]
const SAMPLES: Record<Key, string> = { evenA: 'abaab', endsAb: 'bbaab', noAA: 'abab', div3: '1101' }

function Runner() {
  const [key, setKey] = useState<Key>('evenA')
  const ex = DFA_EXAMPLES[key]
  const d = ex.dfa
  const [text, setText] = useState(SAMPLES.evenA)
  const [step, setStep] = useState(0)
  const run = useMemo(() => dfaRun(d, text), [d, text])
  const valid = run.invalid === null
  const last = run.trace.length - 1
  const i = Math.min(step, last)
  const done = i === last
  const accepted = useMemo(() => allStrings(d.alphabet, 5).filter(ex.test).slice(0, 8), [d, ex])
  const pick = (k: Key) => { setKey(k); setText(SAMPLES[k]); setStep(0) }

  return (
    <Card>
      <Chips label="Machine" value={key} onChange={pick} options={KEYS.map((k) => ({ key: k, label: DFA_EXAMPLES[k].dfa.name ?? k }))} />
      <p className="mt-2 text-sm text-soft">Language: <strong className="text-ink">{ex.describe}</strong>. Shortest members: {accepted.map((w) => w || 'ε').join(', ')}, …</p>
      <div className="mt-3">
        <TextField label={`Input string over {${d.alphabet.join(', ')}} (leave empty for ε)`} value={text} onChange={(v) => { setText(v); setStep(0) }} error={valid ? null : `“${run.invalid}” is not in the alphabet.`} />
      </div>
      <div className="mt-3">
        <Automaton states={d.states} start={d.start} accept={d.accept} edges={dfaEdges(d, i > 0 ? { from: run.trace[i - 1], to: run.trace[i] } : undefined)} active={valid ? [run.trace[i]] : []} label={`Diagram of the DFA ${d.name}`} />
      </div>
      {valid && (
        <div className="mt-2 space-y-3">
          <InputTape text={text} pos={i} />
          <Stepper index={i} last={last} onChange={setStep} />
          <p className="text-sm tabular-nums text-soft" aria-live="polite">
            {i === 0 ? <>Start in <strong className="text-ink">{d.start}</strong>.</> : <>Read <strong className="text-ink">{text[i - 1]}</strong>: δ({run.trace[i - 1]}, {text[i - 1]}) = <strong className="text-ink">{run.trace[i]}</strong>.</>}{' '}
            {done && <>Input finished in <strong className="text-ink">{run.trace[i]}</strong>, which is {run.accepted ? 'an accepting' : 'not an accepting'} state. <Verdict ok={run.accepted} /></>}
          </p>
          <p className="text-xs text-muted">Whole run: {run.trace.join(' → ')}</p>
        </div>
      )}
    </Card>
  )
}

function Combine() {
  const [a, setA] = useState<Key>('evenA')
  const [b, setB] = useState<Key>('endsAb')
  const [op, setOp] = useState<'not' | 'and' | 'or' | 'xor'>('and')
  const [text, setText] = useState('aab')
  const A = DFA_EXAMPLES[a]
  const B = DFA_EXAMPLES[b]
  const compatible = A.dfa.alphabet.join() === B.dfa.alphabet.join()
  const result = useMemo(() => (op === 'not' ? complementDFA(A.dfa) : compatible ? productDFA(A.dfa, B.dfa, op) : null), [op, A, B, compatible])
  const ra = dfaRun(A.dfa, text)
  const rb = compatible ? dfaRun(B.dfa, text) : null
  const rr = result ? dfaRun(result, text) : null
  const wrong = ra.invalid !== null

  return (
    <Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><p className="mb-1 text-sm font-semibold text-ink">Machine A</p><Chips label="Machine A" value={a} onChange={(k) => { setA(k); setText(SAMPLES[k]) }} options={KEYS.map((k) => ({ key: k, label: DFA_EXAMPLES[k].dfa.name ?? k }))} /></div>
        {op !== 'not' && <div><p className="mb-1 text-sm font-semibold text-ink">Machine B</p><Chips label="Machine B" value={b} onChange={setB} options={KEYS.map((k) => ({ key: k, label: DFA_EXAMPLES[k].dfa.name ?? k }))} /></div>}
      </div>
      <div className="mt-3"><Chips label="Operation" value={op} onChange={setOp} options={[{ key: 'not', label: 'complement of A' }, { key: 'and', label: 'A and B (intersection)' }, { key: 'or', label: 'A or B (union)' }, { key: 'xor', label: 'exactly one of A, B' }]} /></div>
      {!result ? (
        <p className="mt-3 text-sm text-warn">A and B use different alphabets, so the product construction does not apply directly. Pick two machines over the same alphabet.</p>
      ) : (
        <>
          <p className="mt-3 text-sm text-soft">
            {op === 'not' ? <>Complement: same states and arrows, accepting and non-accepting states swapped. <strong className="text-ink">{result.states.length} states.</strong></> : <>Product: each state is a pair (state of A, state of B), run in parallel. Reachable pairs: <strong className="text-ink">{result.states.length}</strong> (at most {A.dfa.states.length} × {B.dfa.states.length} = {A.dfa.states.length * B.dfa.states.length}). A pair accepts when {op === 'and' ? 'both parts accept' : op === 'or' ? 'at least one part accepts' : 'exactly one part accepts'}.</>}
          </p>
          <Automaton states={result.states} start={result.start} accept={result.accept} edges={dfaEdges(result)} active={wrong ? [] : [rr!.trace.at(-1)!]} label="The combined DFA" width={640} />
          <div className="mt-2">
            <TextField label="Try a string" value={text} onChange={setText} error={wrong ? 'Use only symbols from the machines’ alphabet.' : null} width="w-48" />
            {!wrong && rr && (
              <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-soft" aria-live="polite">
                <span>A: <Verdict ok={ra.accepted} /></span>
                {op !== 'not' && rb && <span>B: <Verdict ok={rb.accepted} /></span>}
                <span>Result: <Verdict ok={rr.accepted} /></span>
              </p>
            )}
          </div>
        </>
      )}
    </Card>
  )
}

export default function DfaModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="The simplest model of computation">
        <Prose>
          <p>
            A <strong>deterministic finite automaton</strong> (DFA) is a machine with a fixed, finite amount of memory. It reads a string one symbol at a time, left to right, never goes back, and after the last symbol it answers yes or no. Formally it is a 5-tuple <strong>(Q, Σ, δ, q₀, F)</strong>:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Q</strong>: a finite set of states (the memory).</li>
            <li><strong>Σ</strong>: the input alphabet.</li>
            <li><strong>δ : Q × Σ → Q</strong>: the transition function. It is <em>total</em>: every state has exactly one arrow for every symbol.</li>
            <li><strong>q₀ ∈ Q</strong>: the start state.</li>
            <li><strong>F ⊆ Q</strong>: the accepting states.</li>
          </ul>
          <p>
            The machine accepts w if, starting in q₀ and applying δ once per symbol, it ends in a state of F. The <strong>language of the machine</strong>, L(M), is the set of all strings it accepts. A language is <strong>regular</strong> if some DFA recognises it. The extended function δ̂(q, w) is defined by δ̂(q, ε) = q and δ̂(q, wa) = δ(δ̂(q, w), a), so w ∈ L(M) exactly when δ̂(q₀, w) ∈ F.
          </p>
          <p>
            The secret of designing a DFA is to decide <em>what each state remembers</em>. The “even number of a’s” machine needs just one bit (even or odd). The “multiple of 3” machine remembers the remainder so far, which is enough because reading a bit b turns the number n into 2n + b, and (2n + b) mod 3 depends only on n mod 3 and b.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: run a DFA, one symbol at a time">
        <Runner />
      </Section>

      <Section title="Building new machines from old ones">
        <Prose>
          <p>
            Regular languages are <strong>closed</strong> under many operations, and the proofs are constructions you can run. For the <strong>complement</strong>, keep the machine and swap accepting with non-accepting states (this works because the DFA is total and deterministic: each string ends in exactly one state). For the <strong>product construction</strong>, run two DFAs side by side: states are pairs (p, q), and δ((p, q), a) = (δ₁(p, a), δ₂(q, a)). Choosing which pairs accept gives intersection, union or symmetric difference, all with at most |Q₁|·|Q₂| states.
          </p>
        </Prose>
        <Combine />
      </Section>

      <Section title="Pitfalls">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Don’t forget the dead state" tone="warn">
            <p>A DFA must have an arrow for every symbol from every state. When a string can never be accepted any more (say, after seeing “aa” in the no-two-a’s machine), send it to a <strong>trap state</strong> that loops to itself on every symbol. Leaving transitions out is an NFA, not a DFA.</p>
          </Note>
          <Note title="Complementing needs a total DFA" tone="warn">
            <p>Swapping accepting states only complements the language if every string has exactly one run. If you left out the dead state, the “missing” strings stay rejected in both machines. Also remember that ε is accepted exactly when the start state is accepting.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A DFA over {'{a, b}'} has 4 states. How many arrows does its complete diagram have if you draw one arrow per (state, symbol) pair?</>} answer={8} hint="δ is total: one arrow for each state and each symbol." explain={<>|Q| × |Σ| = 4 × 2 = 8 transitions, counting self-loops. (Drawings often merge parallel arrows into one with two labels.)</>} />
          <NumberQuestion number={2} prompt={<>The “binary multiple of 3” DFA reads 1101 (the number 13). Which remainder does it end in? Enter 0, 1 or 2.</>} answer={1} hint="Each bit b maps remainder r to (2r + b) mod 3. Start at 0: 1 → 1, 1 → 0, 0 → 0, 1 → 1." explain={<>0 →(1)→ 1 →(1)→ 0 →(0)→ 0 →(1)→ 1. It ends in r1, so 13 is not a multiple of 3 (13 = 4·3 + 1).</>} />
          <ChoiceQuestion number={3} prompt={<>How do you build a DFA for the complement of a regular language, starting from a DFA?</>} options={['Swap accepting and non-accepting states', 'Reverse every arrow', 'Make the start state accepting', 'Delete the trap state']} answer={0} hint="Every string ends in exactly one state." explain={<>Because the DFA is total and deterministic, each string ends in exactly one state; accepting it in the new machine means it was rejected in the old one.</>} />
          <NumberQuestion number={4} prompt={<>You form the product DFA of machines with 3 and 4 states. At most how many states can it have?</>} answer={12} hint="Pairs (p, q)." explain={<>There are 3 × 4 = 12 pairs. Often fewer are reachable.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
