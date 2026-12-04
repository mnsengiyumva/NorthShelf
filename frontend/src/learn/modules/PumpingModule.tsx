import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Automaton, { dfaEdges } from '../components/Automaton'
import Slider from '../components/Slider'
import { Chips, TextField, Verdict } from '../components/TheoryUI'
import { dfaAccepts, DFA_EXAMPLES, dfaRun } from '../engines/automata'
import { dfaPumping, LANGUAGES, pump, pumpTable } from '../engines/pumping'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('pumping-lemma')!
type LKey = keyof typeof LANGUAGES
const LKEYS = Object.keys(LANGUAGES) as LKey[]
const SHORT: Record<LKey, string> = { anbn: 'aⁿbⁿ', equal: 'equal a’s and b’s', palindrome: 'palindromes', squares: 'aⁿ, n a perfect square', ww: 'ww', evenA: 'even number of a’s (regular)', endsAb: 'ends in ab (regular)' }
const show = (s: string) => s || 'ε'
const ALT: Partial<Record<LKey, (p: number) => string>> = {
  anbn: (p) => 'ab'.repeat(p),
  equal: (p) => 'ab'.repeat(p),
  palindrome: (p) => 'a'.repeat(2 * p),
  ww: (p) => 'a'.repeat(2 * p),
}

function Game() {
  const [lk, setLk] = useState<LKey>('anbn')
  const [p, setP] = useState(4)
  const [choice, setChoice] = useState<'good' | 'alt' | 'custom'>('good')
  const [custom, setCustom] = useState('aabb')
  const lang = LANGUAGES[lk]
  const alt = ALT[lk]
  const w = choice === 'custom' ? custom : choice === 'alt' && alt ? alt(p) : lang.example(p)
  const t = useMemo(() => pumpTable(lang, w, p), [lang, w, p])
  const bad = [...w].find((c) => !lang.alphabet.includes(c))
  const survivors = t.rows.filter((r) => r.breakI === null).length

  return (
    <Card>
      <Chips label="Language" value={lk} onChange={(k) => { setLk(k); setChoice('good') }} options={LKEYS.map((k) => ({ key: k, label: SHORT[k] }))} />
      <p className="mt-2 text-sm text-soft"><strong className="text-ink">L = {lang.name}.</strong> {lang.note}</p>
      <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-3">
        <Slider label="Adversary’s pumping length p" value={p} min={2} max={7} onChange={setP} width="w-44" />
        <div>
          <p className="mb-1 text-sm text-soft">You pick the string w ∈ L</p>
          <Chips label="Choice of w" value={choice} onChange={setChoice} options={[{ key: 'good', label: `Standard choice` }, ...(alt ? [{ key: 'alt' as const, label: 'A tempting alternative' }] : []), { key: 'custom', label: 'My own string' }]} />
        </div>
        {choice === 'custom' && <TextField label={`Your w (alphabet ${lang.alphabet.join(', ')})`} value={custom} onChange={setCustom} width="w-56" />}
      </div>
      <p className="mt-3 break-all font-mono text-lg text-ink">w = {show(w)} <span className="font-sans text-sm text-soft">(length {w.length})</span></p>
      {bad ? (
        <p className="mt-2 text-sm text-warn">“{bad}” is not in the alphabet of this language.</p>
      ) : !t.inLanguage ? (
        <p className="mt-2 text-sm text-warn" role="alert">w is not in L, so it cannot be used: the lemma speaks only about strings that belong to the language.</p>
      ) : w.length < p ? (
        <p className="mt-2 text-sm text-warn" role="alert">|w| = {w.length} is shorter than p = {p}. The lemma only applies to strings with |w| ≥ p; make w longer.</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-soft" aria-live="polite">
            The adversary may split w = xyz in any way with |xy| ≤ {p} and |y| ≥ 1: that is <strong className="text-ink">{t.rows.length}</strong> splits. You win a split if you can find an i for which xyⁱz leaves L.{' '}
            {t.allBroken ? <><Verdict ok yes="You beat every split" /> Since this works for every legal split, w cannot be pumped. If this works for every p, then L is not regular.</> : <><Verdict ok={false} no={`${survivors} split${survivors === 1 ? '' : 's'} survive`} /> {lang.regular ? 'This language is regular, so some split must survive: the lemma can never prove a language is regular.' : 'This choice of w proves nothing: the adversary has a split whose pumped strings all stay in L. Try the standard choice.'}</>}
          </p>
          <div className="mt-3 max-h-80 overflow-auto rounded-md border border-line">
            <table className="w-full border-collapse text-sm tabular-nums">
              <caption className="sr-only">All legal splits of w and the first i that pumps the string out of the language</caption>
              <thead className="sticky top-0 bg-surface text-left text-soft"><tr><th className="px-2 py-1">x</th><th className="px-2 py-1">y</th><th className="px-2 py-1">z</th><th className="px-2 py-1">result</th></tr></thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={i} className={r.breakI === null ? 'bg-warn-soft' : ''}>
                    <td className="border-t border-line px-2 py-1 font-mono">{show(r.x)}</td>
                    <td className="border-t border-line px-2 py-1 font-mono font-bold">{show(r.y)}</td>
                    <td className="border-t border-line px-2 py-1 font-mono">{show(r.z)}</td>
                    <td className="border-t border-line px-2 py-1">{r.breakI === null ? 'xyⁱz ∈ L for i = 0…3: this split survives' : <>i = {r.breakI}: <span className="font-mono">{show(r.pumped!)}</span> ∉ L ✓</>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Card>
  )
}

const SAMPLES = { evenA: 'abbab', endsAb: 'bbbab', noAA: 'ababab', div3: '110' } as const

function ProofDemo() {
  const [k, setK] = useState<keyof typeof SAMPLES>('endsAb')
  const [text, setText] = useState<string>(SAMPLES.endsAb)
  const d = DFA_EXAMPLES[k].dfa
  const run = dfaRun(d, text)
  const dec = run.invalid === null && run.accepted ? dfaPumping(d, text) : null
  const repeatedAt = dec ? run.trace[dec.x.length] : null
  return (
    <Card>
      <Chips label="DFA" value={k} onChange={(x) => { setK(x); setText(SAMPLES[x]) }} options={(Object.keys(SAMPLES) as (keyof typeof SAMPLES)[]).map((x) => ({ key: x, label: DFA_EXAMPLES[x].dfa.name ?? x }))} />
      <div className="mt-3"><Automaton states={d.states} start={d.start} accept={d.accept} edges={dfaEdges(d)} active={repeatedAt ? [repeatedAt] : []} label={`DFA ${d.name}`} /></div>
      <div className="mt-2"><TextField label={`An accepted string with at least ${d.states.length} symbols`} value={text} onChange={setText} width="w-64" error={run.invalid ? `“${run.invalid}” is not in the alphabet.` : null} /></div>
      <div className="mt-3 text-sm text-soft" aria-live="polite">
        {run.invalid ? null : !run.accepted ? <p>This string is rejected, so there is nothing to pump. Try an accepted string.</p> : text.length < d.states.length ? <p>The string has {text.length} symbols but the machine has p = {d.states.length} states: the lemma needs |w| ≥ p. Try a longer string.</p> : dec && (
          <>
            <p>The machine has p = <strong className="text-ink">{d.states.length}</strong> states. In its run <span className="font-mono text-ink">{run.trace.join(' → ')}</span> there are {text.length + 1} visits to states, so by the pigeonhole principle some state repeats within the first p symbols. The first repeat is <strong className="text-ink">{repeatedAt}</strong>.</p>
            <p className="mt-1">x = <code className="font-mono text-ink">{show(dec.x)}</code> (before the loop), y = <code className="font-mono text-ink">{show(dec.y)}</code> (around the loop, so |y| ≥ 1), z = <code className="font-mono text-ink">{show(dec.z)}</code> (after). Also |xy| = {dec.x.length + dec.y.length} ≤ p = {dec.p}.</p>
            <ul className="mt-2 space-y-0.5">
              {[0, 1, 2, 3, 4].map((i) => <li key={i}>i = {i}: <code className="font-mono text-ink">{show(pump(dec, i))}</code> <Verdict ok={dfaAccepts(d, pump(dec, i))} /></li>)}
            </ul>
            <p className="mt-1">Going around the loop any number of times (including zero) ends in the same state, so every xyⁱz is accepted. That is the whole proof of the lemma.</p>
          </>
        )}
      </div>
    </Card>
  )
}

export default function PumpingModule() {
  return (
    <ModuleShell meta={meta}>
      <Section title="Why some languages are not regular">
        <Prose>
          <p>
            A DFA has only finitely many states, so it cannot count without bound. Reading a very long string forces it to <em>repeat a state</em>, and between the two visits it has done something it can do again and again. The <strong>pumping lemma</strong> turns that observation into a tool:
          </p>
          <p className="rounded-md bg-paper p-3 text-ink">
            If L is regular, then there is a number p ≥ 1 (the pumping length) such that every string w ∈ L with |w| ≥ p can be split as w = xyz with (1) |y| ≥ 1, (2) |xy| ≤ p, and (3) xyⁱz ∈ L for every i ≥ 0.
          </p>
          <p>
            The lemma is a statement with a tricky pattern of quantifiers: <strong>∃p ∀w ∃(x,y,z) ∀i</strong>. To prove a language <em>not</em> regular you negate it, which turns the quantifiers around: <strong>∀p ∃w ∀(x,y,z) ∃i</strong>. Treat it as a game against an adversary:
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>The adversary picks p. (You cannot choose it; your argument must work for every p.)</li>
            <li>You pick a string w ∈ L with |w| ≥ p. Your w will normally depend on p.</li>
            <li>The adversary picks any split w = xyz obeying |xy| ≤ p and |y| ≥ 1.</li>
            <li>You pick i ≥ 0 and show that xyⁱz ∉ L.</li>
          </ol>
          <p>If you can always win, L is not regular. The art is choosing w so that the condition |xy| ≤ p traps y inside a single block of symbols.</p>
        </Prose>
      </Section>

      <Section title="Experiment: play against every split at once">
        <Game />
      </Section>

      <Section title="Where the lemma comes from">
        <Prose>
          <p>
            Take a DFA with p states and any accepted string w with |w| ≥ p. Its run visits |w| + 1 ≥ p + 1 states, so by the pigeonhole principle two of the first p + 1 are the same state. The input between those two visits is y (so |y| ≥ 1), the input before is x (so |xy| ≤ p), and the input after is z. Looping through y again or skipping it leads to the same state, so xyⁱz is accepted for every i.
          </p>
        </Prose>
        <ProofDemo />
      </Section>

      <Section title="Pitfalls">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="It only proves non-regularity" tone="warn">
            <p>The lemma is a necessary condition for regularity, not a sufficient one. A language can satisfy the pumping property and still fail to be regular, so “I found a pumpable split” proves nothing. To show a language is regular, give a DFA, NFA or regular expression. To prove the exact boundary, use Myhill–Nerode.</p>
          </Note>
          <Note title="Typical errors in the game" tone="warn">
            <p>Picking a specific p (the adversary chooses it). Picking a w that does not depend on p. Picking a w ∉ L or with |w| &lt; p. Showing only one split instead of <em>all</em> splits with |xy| ≤ p. Forgetting that i = 0 (deleting y) is also allowed: for aⁿbⁿ it is often the easiest.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion number={1} prompt={<>What can the pumping lemma be used for?</>} options={['Proving that a language is not regular', 'Proving that a language is regular', 'Proving that a language is context-free', 'Minimizing a DFA']} answer={0} hint="It is a necessary condition." explain={<>Every regular language satisfies the pumping property, so a language that violates it is not regular. It cannot prove regularity.</>} />
          <NumberQuestion number={2} prompt={<>For L = {'{aⁿbⁿ}'} with p = 5 and w = a⁵b⁵, how many splits xyz satisfy |xy| ≤ 5 and |y| ≥ 1?</>} answer={15} hint="For each length of xy from 1 to 5 there are that many places to start y: 1 + 2 + 3 + 4 + 5." explain={<>If |xy| = k then x can have length 0, …, k − 1, which is k choices. Total 1 + 2 + 3 + 4 + 5 = 15 splits.</>} />
          <ChoiceQuestion number={3} prompt={<>In the proof that aⁿbⁿ is not regular, with w = aᵖbᵖ, why must y consist only of a’s?</>} options={['|xy| ≤ p and the first p symbols are all a’s', 'Because y has to be non-empty', 'Because aⁿbⁿ has more a’s than b’s', 'Because i can be 0']} answer={0} hint="Look at condition (2)." explain={<>The first p symbols of aᵖbᵖ are all a’s and |xy| ≤ p, so both x and y lie inside the a-block. Pumping y then changes the number of a’s but not the number of b’s.</>} />
          <ChoiceQuestion number={4} prompt={<>A language L has the pumping property: every long string in L can be pumped. What can you conclude?</>} options={['Nothing: some non-regular languages also have this property', 'L is regular', 'L is context-free', 'L is finite']} answer={0} hint="Is the lemma an “if and only if”?" explain={<>The lemma is only one direction (regular ⇒ pumpable). Some non-regular languages are pumpable too, so you cannot conclude regularity.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
