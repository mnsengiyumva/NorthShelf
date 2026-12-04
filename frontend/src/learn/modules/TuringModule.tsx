import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Stepper from '../components/Stepper'
import { btnSecondary } from '../../ui'
import { Chips, TextField, Verdict } from '../components/TheoryUI'
import { diagonal, TM_EXAMPLES, tmRun } from '../engines/turing'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('turing-machines')!
type TKey = keyof typeof TM_EXAMPLES
const TKEYS = Object.keys(TM_EXAMPLES) as TKey[]
const NAMES: Record<TKey, string> = { anbncn: 'aⁿbⁿcⁿ decider', palindrome: 'palindrome decider', increment: 'binary increment', loop: 'a machine that loops' }
const MAX = 400

function Tape({ tape, head, blank }: { tape: string[]; head: number; blank: string }) {
  const pad = 2
  const cells = [...tape, ...Array(pad).fill(blank)]
  return (
    <div className="overflow-x-auto pb-1" aria-label={`Tape: ${tape.join('')}, head at cell ${head + 1}`}>
      <div className="inline-flex flex-col items-start">
        <div className="inline-flex">
          {cells.map((c, i) => <span key={i} className={`flex h-9 w-9 items-center justify-center border border-line-strong font-mono text-lg ${i === head ? 'bg-brand-soft font-bold text-ink' : c === blank ? 'bg-paper text-muted' : 'bg-surface text-ink'}`}>{c}</span>)}
        </div>
        <div className="inline-flex">{cells.map((_, i) => <span key={i} className="w-9 text-center text-brand" aria-hidden="true">{i === head ? '▲' : ''}</span>)}</div>
      </div>
    </div>
  )
}

const SAMPLE: Record<TKey, string> = { anbncn: 'aabbcc', palindrome: 'abba', increment: '1011', loop: 'a' }

function Runner() {
  const [k, setK] = useState<TKey>('anbncn')
  const ex = TM_EXAMPLES[k]
  const [w, setW] = useState(SAMPLE.anbncn)
  const [step, setStep] = useState(0)
  const bad = [...w].find((c) => !ex.alphabet.includes(c))
  const res = useMemo(() => (bad ? null : tmRun(ex.tm, w, MAX)), [ex, w, bad])
  const last = res ? res.configs.length - 1 : 0
  const i = Math.min(step, last)
  const cfg = res?.configs[i]
  const rule = cfg && i > 0 ? res!.configs[i - 1] : null
  const pick = (x: TKey) => { setK(x); setW(SAMPLE[x]); setStep(0) }
  return (
    <Card>
      <Chips label="Machine" value={k} onChange={pick} options={TKEYS.map((x) => ({ key: x, label: NAMES[x] }))} />
      <p className="mt-2 text-sm text-soft">{ex.describe}</p>
      <div className="mt-3"><TextField label={`Input over {${ex.alphabet.join(', ')}}`} value={w} onChange={(v) => { setW(v); setStep(0) }} error={bad ? `“${bad}” is not in the alphabet.` : null} /></div>
      {res && cfg && (
        <div className="mt-3 space-y-3" aria-live="polite">
          <Tape tape={cfg.tape} head={cfg.head} blank={ex.tm.blank} />
          <Stepper index={i} last={last} onChange={setStep} />
          <p className="text-sm text-soft">Step {i}: state <strong className="text-ink">{cfg.state}</strong>, reading <strong className="font-mono text-ink">{cfg.tape[cfg.head] ?? ex.tm.blank}</strong>.{rule && <> The previous step was in state {rule.state}.</>}</p>
          {i === last && (res.status === 'timeout' ? <p className="text-sm text-warn" role="status">No answer after {MAX} steps: this machine may be looping forever. In general we cannot tell a slow machine from one that never halts.</p> : <p className="text-sm text-soft">Halted after {res.steps} steps. <Verdict ok={res.status === 'accept'} yes="Accept" no="Reject" /></p>)}
        </div>
      )}
      <details className="mt-3 text-sm text-soft">
        <summary className="cursor-pointer text-ink">The transition table ({Object.keys(ex.tm.rules).length} rules)</summary>
        <p className="mt-1">Format: (state, read) → (new state, write, move). A missing rule means reject. Blank is “{ex.tm.blank}”.</p>
        <ul className="mt-1 grid gap-x-6 font-mono sm:grid-cols-2">{Object.entries(ex.tm.rules).map(([key, [n, wr, m]]) => <li key={key}>({key}) → ({n}, {wr}, {m})</li>)}</ul>
      </details>
    </Card>
  )
}

const START = [
  [true, false, true, true, false, false],
  [false, false, true, false, true, true],
  [true, true, false, false, false, true],
  [false, true, true, true, false, false],
  [true, false, false, true, true, false],
  [false, false, false, true, false, true],
]

function Diagonal() {
  const [t, setT] = useState<boolean[][]>(START)
  const d = useMemo(() => diagonal(t), [t])
  const n = t.length
  const toggle = (i: number, j: number) => setT(t.map((row, a) => row.map((v, b) => (a === i && b === j ? !v : v))))
  return (
    <Card>
      <p className="text-sm text-soft">Imagine a list of programs M₁ … M₆ and inputs 1 … 6. Cell (i, j) says whether program Mᵢ accepts input j. Click cells to change them. The <strong className="text-ink">diagonal language D</strong> accepts input i exactly when Mᵢ does <em>not</em> accept i.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="border-collapse text-center text-sm">
          <caption className="sr-only">Table of which program accepts which input, with the flipped diagonal</caption>
          <thead><tr><th className="p-1" />{t.map((_, j) => <th key={j} className="px-3 py-1 text-soft">input {j + 1}</th>)}</tr></thead>
          <tbody>
            {t.map((row, i) => (
              <tr key={i}>
                <th className="pr-3 text-left text-soft">M{i + 1}</th>
                {row.map((v, j) => (
                  <td key={j} className="p-0.5">
                    <button type="button" onClick={() => toggle(i, j)} aria-label={`M${i + 1} on input ${j + 1}: ${v ? 'accepts' : 'rejects'}`} className={`h-9 w-14 rounded border text-sm font-semibold ${i === j ? 'border-brand ring-2 ring-brand' : 'border-line-strong'} ${v ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`}>{v ? 'yes' : 'no'}</button>
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <th className="pr-3 pt-2 text-left text-ink">D</th>
              {d.map((v, j) => <td key={j} className="p-0.5 pt-2"><span className={`inline-flex h-9 w-14 items-center justify-center rounded border-2 border-ink text-sm font-bold ${v ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`}>{v ? 'yes' : 'no'}</span></td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-sm text-soft" aria-live="polite">D differs from every row: it disagrees with M{'ᵢ'} at input i (the outlined cell). So D is <strong className="text-ink">none of M₁ … M{n}</strong>, however you edit the table. The same argument works for an infinite table, which is why there are languages that no program recognises.</p>
      <button type="button" className={`${btnSecondary} mt-2`} onClick={() => setT(START)}>Reset table</button>
    </Card>
  )
}

export default function TuringModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="The model of computation">
        <Prose>
          <p>
            A <strong>Turing machine</strong> has a finite control (states) and an <strong>infinite tape</strong> of cells, with a head that reads and writes one cell at a time. In each step, depending on its state and the symbol under the head, it writes a symbol, moves the head left or right, and changes state: δ(q, a) = (r, b, L/R). The input is written on the tape (the rest is blank). It halts in the <strong>accept</strong> or <strong>reject</strong> state, or <strong>runs forever</strong>. A configuration is (state, tape contents, head position).
          </p>
          <p>
            Two languages arise from one machine M. M <strong>recognises</strong> L if it accepts exactly the strings of L (on others it rejects <em>or loops</em>). M <strong>decides</strong> L if in addition it halts on every input. A language is <strong>Turing-recognisable</strong> (recursively enumerable) if some machine recognises it, and <strong>decidable</strong> (recursive) if some machine decides it. Deciding is the stronger property: a decider always gives an answer.
          </p>
          <p>
            The <strong>Church–Turing thesis</strong> says that anything that can be computed by any reasonable procedure can be computed by a Turing machine. Variants (several tapes, nondeterminism, a two-dimensional tape) do not add power; they only change the speed. This is why Turing machines are the standard definition of “algorithm” when we prove that something is <em>impossible</em>.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: run a machine on its tape">
        <Runner />
      </Section>

      <Section title="Some problems have no algorithm: the diagonal argument">
        <Prose>
          <p>
            There are only countably many Turing machines (each is a finite description) but uncountably many languages. So most languages are not even recognisable. Cantor’s diagonal argument builds a language that no machine decides: list the machines, and define D to disagree with the i-th machine on the i-th input. Play with the table below: whatever you put in it, D is not a row.
          </p>
        </Prose>
        <Diagonal />
        <Prose>
          <p className="mt-4">
            The <strong>halting problem</strong> is the language HALT = {'{ ⟨M, w⟩ : M halts on input w }'}. It is recognisable (just run M on w and accept when it halts) but <strong>not decidable</strong>. Proof: suppose a decider H for HALT existed. Build a machine D that, on input ⟨M⟩, runs H on ⟨M, ⟨M⟩⟩ and then does the opposite: if H says “M halts on its own description”, D loops forever; if H says “M loops”, D halts. Now run D on its own description ⟨D⟩. If D halts on ⟨D⟩, then H said it halts, so D loops: contradiction. If D loops on ⟨D⟩, then H said it loops, so D halts: contradiction. Hence H cannot exist.
          </p>
          <p>
            Other undecidable problems are shown by <strong>reductions</strong>: if solving problem B would let you solve the halting problem, then B is undecidable too. Examples: does a program ever print “hello”? Do two programs compute the same function? Is a program’s language empty? <strong>Rice’s theorem</strong> says every non-trivial question about what a program’s <em>language</em> is, is undecidable.
          </p>
        </Prose>
      </Section>

      <Section title="The big picture">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <caption className="sr-only">The hierarchy of language classes</caption>
            <thead className="text-left text-soft"><tr><th className="border border-line px-2 py-1">Class</th><th className="border border-line px-2 py-1">Machine</th><th className="border border-line px-2 py-1">Example</th><th className="border border-line px-2 py-1">Not in the class</th></tr></thead>
            <tbody>
              <tr><th className="border border-line px-2 py-1 text-left text-ink">Regular</th><td className="border border-line px-2 py-1">DFA / NFA, regular expression</td><td className="border border-line px-2 py-1">strings ending in ab</td><td className="border border-line px-2 py-1">aⁿbⁿ</td></tr>
              <tr><th className="border border-line px-2 py-1 text-left text-ink">Context-free</th><td className="border border-line px-2 py-1">PDA, context-free grammar</td><td className="border border-line px-2 py-1">aⁿbⁿ, palindromes</td><td className="border border-line px-2 py-1">aⁿbⁿcⁿ, ww</td></tr>
              <tr><th className="border border-line px-2 py-1 text-left text-ink">Decidable</th><td className="border border-line px-2 py-1">Turing machine that always halts</td><td className="border border-line px-2 py-1">aⁿbⁿcⁿ, primality</td><td className="border border-line px-2 py-1">HALT</td></tr>
              <tr><th className="border border-line px-2 py-1 text-left text-ink">Recognisable</th><td className="border border-line px-2 py-1">Turing machine (may loop)</td><td className="border border-line px-2 py-1">HALT</td><td className="border border-line px-2 py-1">the complement of HALT</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-sm text-soft">Each class contains the one above it. A language is decidable exactly when both it and its complement are recognisable (run both machines in parallel; one of them must halt).</p>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>Saying a machine “rejects” when it actually loops. Believing undecidable means “nobody has found an algorithm yet” (it is proven that none exists). Thinking the halting problem says we can <em>never</em> decide whether a particular program halts (we can for many programs; no single algorithm works for all). Confusing decidable with efficient: decidable says nothing about running time (that is complexity theory: P, NP).</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion number={1} prompt={<>What is the difference between a decider and a recogniser?</>} options={['A decider halts on every input; a recogniser may loop on strings not in its language', 'A decider is faster than a recogniser', 'A decider uses one tape, a recogniser uses several', 'There is no difference']} answer={0} hint="Think about what happens on strings outside the language." explain={<>A recogniser only has to accept the strings of its language; on other inputs it may reject or loop. A decider always halts with an answer.</>} />
          <ChoiceQuestion number={2} prompt={<>Which of these problems is <em>not</em> decidable?</>} options={['Does Turing machine M halt on input w?', 'Is a string of the form aⁿbⁿcⁿ?', 'Is a string a palindrome?', 'Is a given number prime?']} answer={0} hint="Which one is the famous impossibility result?" explain={<>The halting problem is undecidable. The other three are decided by ordinary programs (the first two even by the Turing machines above).</>} />
          <NumberQuestion number={3} prompt={<>In a diagonal table with 5 programs the diagonal reads yes, no, no, yes, yes (does program i accept input i?). For how many of the 5 inputs does the diagonal language D accept?</>} answer={2} hint="D flips each diagonal entry." explain={<>D’s answers are no, yes, yes, no, no. It accepts inputs 2 and 3: 2 of them.</>} />
          <NumberQuestion number={4} prompt={<>The binary-increment machine is started on 1011 (the number 11). Which number (in decimal) is on the tape when it halts?</>} answer={12} hint="Run it above, or just add one." explain={<>The machine moves to the right end, then turns trailing 1s into 0s until it finds a 0 and makes it 1: 1011 → 1100, which is 12.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
