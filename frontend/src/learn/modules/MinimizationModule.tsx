import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Automaton, { dfaEdges } from '../components/Automaton'
import Stepper from '../components/Stepper'
import { Chips, Verdict } from '../components/TheoryUI'
import { DFA_EXAMPLES, LAST_TWO, minimizeDFA, MOD4, productDFA, reachable, shortestDistinguishing, type DFA } from '../engines/automata'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('dfa-minimization')!

const MACHINES: Record<string, DFA> = {
  lastTwo: LAST_TWO,
  mod4: MOD4,
  endsAb: DFA_EXAMPLES.endsAb.dfa,
  product: productDFA(DFA_EXAMPLES.evenA.dfa, DFA_EXAMPLES.noAA.dfa, 'and'),
}
const LABEL: Record<string, string> = { lastTwo: 'ends in ab (7 states)', mod4: '1s mod 4, even (5 states)', endsAb: 'ends in ab (3 states)', product: 'even a’s AND no aa' }

function Table() {
  const [k, setK] = useState('lastTwo')
  const d = MACHINES[k]
  const m = useMemo(() => minimizeDFA(d), [d])
  const reach = useMemo(() => reachable(d), [d])
  const [round, setRound] = useState(0)
  const last = m.rounds.length - 1
  const r = Math.min(round, last)
  const markedAt = (p: string, q: string) => {
    for (const rr of m.rounds) if (rr.pairs.some((x) => (x.p === p && x.q === q) || (x.p === q && x.q === p))) return rr.round
    return null
  }
  const done = r === last
  return (
    <Card>
      <Chips label="DFA" value={k} onChange={(x) => { setK(x); setRound(0) }} options={Object.keys(MACHINES).map((x) => ({ key: x, label: LABEL[x] }))} />
      <div className="mt-3"><Automaton states={d.states} start={d.start} accept={d.accept} edges={dfaEdges(d)} label={`The DFA to minimize: ${LABEL[k]}`} layout="grid" /></div>
      {m.unreachable.length > 0 && <p className="text-sm text-soft">Step 0: remove the unreachable state{m.unreachable.length > 1 ? 's' : ''} <strong className="text-ink">{m.unreachable.join(', ')}</strong> (no string reaches them).</p>}
      <p className="mt-2 text-sm text-soft"><strong className="text-ink">Round 0</strong> marks every pair where exactly one state accepts (the empty string tells them apart). <strong className="text-ink">Round r</strong> marks a pair (p, q) if some symbol a sends them to a pair marked in an earlier round: then a·w separates p and q, where w separated the targets. Stop when a round marks nothing.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="border-collapse text-center text-sm" aria-label="Table of state pairs">
          <thead><tr><th className="p-1" />{reach.slice(0, -1).map((s) => <th key={s} className="border border-line px-2 py-1 text-ink">{s}</th>)}</tr></thead>
          <tbody>
            {reach.slice(1).map((row, i) => (
              <tr key={row}>
                <th className="border border-line px-2 py-1 text-left text-ink">{row}</th>
                {reach.slice(0, -1).map((col, j) => {
                  if (j > i) return <td key={col} className="border border-transparent" />
                  const at = markedAt(row, col)
                  const shown = at !== null && at <= r
                  return <td key={col} className={`border border-line px-2 py-1 tabular-nums ${shown ? 'bg-warn-soft font-semibold text-warn' : done ? 'bg-ok-soft text-ok' : ''}`}>{shown ? `✗ ${at}` : done ? '≡' : ''}</td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3"><Stepper index={r} last={last} onChange={setRound} /></div>
      <ul className="mt-2 space-y-0.5 text-sm text-soft" aria-live="polite">
        {m.rounds[r].pairs.length === 0 && <li>No pair is separated in this round.</li>}
        {m.rounds[r].pairs.map((x) => <li key={`${x.p}${x.q}`}>Round {r}: <strong className="text-ink">{x.p}</strong> and <strong className="text-ink">{x.q}</strong> are distinguishable: after “{x.witness || 'ε'}”, exactly one of them is in an accepting state.</li>)}
      </ul>
      {done && (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-soft">Unmarked pairs (≡) are equivalent, so each class becomes one state: <strong className="text-ink">{m.classes.map((c) => `{${c.join(', ')}}`).join('  ')}</strong>. <span aria-live="polite">{reachable(d).length} reachable states → <strong className="text-ink">{m.dfa.states.length}</strong>{m.dfa.states.length === reachable(d).length ? ' (already minimal)' : ''}.</span></p>
          <Automaton states={m.dfa.states} start={m.dfa.start} accept={m.dfa.accept} edges={dfaEdges(m.dfa)} label="The minimal DFA" layout="grid" />
        </div>
      )}
    </Card>
  )
}

function Compare() {
  const list: Record<string, DFA> = { ...MACHINES, evenA: DFA_EXAMPLES.evenA.dfa, noAA: DFA_EXAMPLES.noAA.dfa, minMod4: minimizeDFA(MOD4).dfa }
  const names: Record<string, string> = { ...LABEL, evenA: 'even number of a’s', noAA: 'no aa', minMod4: 'minimal 1s-mod-4 (2 states)' }
  const [a, setA] = useState('lastTwo')
  const [b, setB] = useState('endsAb')
  const same = list[a].alphabet.join() === list[b].alphabet.join()
  const w = same ? shortestDistinguishing(list[a], list[b]) : null
  const opts = Object.keys(list).map((x) => ({ key: x, label: names[x] }))
  return (
    <Card>
      <p className="text-sm text-soft">Do two DFAs accept the same language? Explore the product automaton: the machines differ exactly when some reachable pair has one accepting and one non-accepting component, and the shortest path to it spells the shortest counterexample.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div><p className="mb-1 text-sm font-semibold text-ink">Machine A</p><Chips label="Machine A" value={a} onChange={setA} options={opts} /></div>
        <div><p className="mb-1 text-sm font-semibold text-ink">Machine B</p><Chips label="Machine B" value={b} onChange={setB} options={opts} /></div>
      </div>
      <p className="mt-3 text-sm" aria-live="polite">
        {!same ? <span className="text-warn">These machines use different alphabets, so they cannot be compared.</span> : w === null ? <span className="text-soft"><Verdict ok yes="Equivalent" /> No string separates them: they recognise the same language, even though they have {list[a].states.length} and {list[b].states.length} states.</span> : <span className="text-soft"><Verdict ok={false} no="Different" /> Shortest string accepted by exactly one: <strong className="font-mono text-ink">{w || 'ε (the empty string)'}</strong>.</span>}
      </p>
    </Card>
  )
}

export default function MinimizationModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="Is this the smallest DFA?">
        <Prose>
          <p>
            Different DFAs can recognise the same language. The DFA that remembers the last two symbols and the three-state DFA for “ends in ab” accept exactly the same strings, but one is more than twice the size. Remarkably, there is always a <strong>unique smallest DFA</strong> for a regular language, and you can compute it.
          </p>
          <p>
            Call two strings x and y <strong>indistinguishable</strong> (x ≡<sub>L</sub> y) when no suffix z can tell them apart: for every z, xz ∈ L exactly when yz ∈ L. This is an equivalence relation. The <strong>Myhill–Nerode theorem</strong> says: <em>L is regular if and only if ≡<sub>L</sub> has finitely many equivalence classes, and the number of classes is the number of states of the minimal DFA.</em> Each class is what a DFA must “remember” about the input read so far, and no more.
          </p>
          <p>
            For states instead of strings: p and q are <strong>distinguishable</strong> if some string w sends exactly one of them to an accepting state. The <strong>table-filling algorithm</strong> finds all distinguishable pairs: mark (p, q) if one accepts and the other doesn’t; then repeatedly mark (p, q) if some symbol a leads to an already-marked pair. Unmarked pairs can be merged. (Hopcroft’s partition-refinement algorithm does the same in O(n log n) time.) Always delete unreachable states first.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: fill the table, round by round">
        <Table />
      </Section>

      <Section title="Equivalence checking">
        <Compare />
      </Section>

      <Section title="Pitfalls">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Same-looking isn’t the same" tone="warn">
            <p>Two states are mergeable only if they agree on <em>every</em> future string, not just the next few symbols. That is why the algorithm repeats until nothing changes, and why a pair can be marked in a late round with a long witness string.</p>
          </Note>
          <Note title="Myhill–Nerode also proves non-regularity">
            <p>If you can exhibit infinitely many strings that are pairwise distinguishable (for aⁿbⁿ take a, aa, aaa, …: the suffix bᵏ separates aʲ from aᵏ for j ≠ k), then there are infinitely many classes and the language is not regular. It is an alternative to the pumping lemma, and it is an exact characterisation.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>The 7-state “last two symbols” DFA for “ends in ab” minimizes to how many states?</>} answer={3} hint="You only need to know: is the last symbol b preceded by a? Is the last symbol a? Neither?" explain={<>The classes are {'{ε, b, bb}'} (no progress towards ab), {'{a, aa, ba}'} (the last symbol is an a) and {'{ab}'} (just read ab: accepting). Table-filling merges exactly these, leaving 3 states.</>} />
          <ChoiceQuestion number={2} prompt={<>When are two DFA states <em>distinguishable</em>?</>} options={['Some string leads exactly one of them to an accepting state', 'They have different names', 'They have different numbers of incoming arrows', 'Exactly one of them is reachable']} answer={0} hint="Think of the witness string in the table." explain={<>Distinguishable means a separating string exists. Names, degrees and reachability are irrelevant. Unreachable states are removed beforehand, not compared.</>} />
          <NumberQuestion number={3} prompt={<>A regular language has exactly 5 Myhill–Nerode classes. How many states does its minimal DFA have?</>} answer={5} hint="Each class is one state." explain={<>By the Myhill–Nerode theorem the minimal DFA has exactly one state per equivalence class: 5.</>} />
          <ChoiceQuestion number={4} prompt={<>What should you do before running the table-filling algorithm?</>} options={['Remove unreachable states', 'Convert to an NFA', 'Complement the machine', 'Add a new start state']} answer={0} hint="Unreachable states can’t affect the language." explain={<>Unreachable states don’t change the language but would appear as extra states in the result. Remove them first.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
