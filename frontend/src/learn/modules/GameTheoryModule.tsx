import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { btnSecondary } from '../../ui'
import { bestResponseCol, bestResponseRow, expectedCol, expectedRow, GAMES, mixed2x2, pureNash, strictlyDominatedRows } from '../engines/game'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('game-theory')!

export default function GameTheoryModule() {
  const [key, setKey] = useState('pd')
  const G = GAMES[key]
  const nash = pureNash(G.g)
  const mix = mixed2x2(G.g)
  const dom = strictlyDominatedRows(G.g)
  const [q, setQ] = useState(0.5)
  const isNash = (i: number, j: number) => nash.some(([a, b]) => a === i && b === j)
  const brR = (i: number, j: number) => bestResponseRow(G.g, j).includes(i)
  const brC = (i: number, j: number) => bestResponseCol(G.g, i).includes(j)

  return (
    <ModuleShell meta={meta}>
      <Section title="Strategic thinking: when my best move depends on yours">
        <Prose>
          <p>
            In a <strong>normal-form game</strong> each player chooses a strategy without knowing the other’s choice. A table lists the payoff to each player for every pair of choices. The central question is not “what is best?” but “what is best <em>given what the other will do</em>?”
          </p>
          <p>
            A <strong>best response</strong> is the strategy that maximises your payoff given the other player’s choice. A <strong>Nash equilibrium</strong> is a profile where every player is simultaneously best-responding: nobody can gain by changing their own strategy alone. To find pure equilibria, mark each player’s best responses in each row or column; a cell with both marks is an equilibrium. A strategy is <strong>strictly dominated</strong> if another does better against every opposing choice, and rational players never use it.
          </p>
          <p>
            Some games have no pure equilibrium (matching pennies). Nash proved that with <strong>mixed strategies</strong> (randomising with probabilities) every finite game has an equilibrium. In a 2×2 game the mix is found by the <strong>indifference principle</strong>: each player randomises so as to make the <em>other</em> indifferent between their options, otherwise the other would simply pick the better one.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: pick a game, find the equilibria">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Game">
          {Object.entries(GAMES).map(([k, v]) => <button key={k} type="button" aria-pressed={k === key} className={`${btnSecondary} ${k === key ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setKey(k)}>{v.name}</button>)}
        </div>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full max-w-lg border-collapse text-center text-sm" aria-label={`${G.name} payoff matrix`}>
              <thead>
                <tr><th className="p-2" /><th className="p-2 text-soft" colSpan={2}>Column player</th></tr>
                <tr><th className="p-2 text-soft">Row player</th>{G.cols.map((c) => <th key={c} className="border border-line p-2 text-ink">{c}</th>)}</tr>
              </thead>
              <tbody>
                {G.g.map((row, i) => (
                  <tr key={i}>
                    <th className="border border-line p-2 text-left text-ink">{G.rows[i]}</th>
                    {row.map((c, j) => (
                      <td key={j} className={`border border-line p-3 tabular-nums ${isNash(i, j) ? 'bg-brand-soft font-bold' : ''}`}>
                        <span className={brR(i, j) ? 'rounded bg-ok/20 px-1 text-ok underline' : 'text-soft'}>{c[0]}</span>
                        {', '}
                        <span className={brC(i, j) ? 'rounded bg-warn/20 px-1 text-warn underline' : 'text-soft'}>{c[1]}</span>
                        {isNash(i, j) && <span className="ml-1 text-xs text-brand">★</span>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">Payoffs are (row, column). Green underline: row player’s best response in that column. Orange underline: column player’s best response in that row. ★ shaded cell: both underlined, a pure Nash equilibrium.</p>
          <div className="mt-3 space-y-1 text-sm text-soft" aria-live="polite">
            <p>{G.note}</p>
            <p>Pure equilibria: <strong className="text-ink">{nash.length ? nash.map(([i, j]) => `(${G.rows[i]}, ${G.cols[j]})`).join(' and ') : 'none'}</strong>.</p>
            <p>Strictly dominated row strategies: <strong className="text-ink">{dom.length ? dom.map((i) => G.rows[i]).join(', ') : 'none'}</strong>.</p>
            {mix ? <p>Mixed equilibrium: row plays {G.rows[0]} with probability <strong className="text-ink">{fmt(mix.p, 3)}</strong>, column plays {G.cols[0]} with probability <strong className="text-ink">{fmt(mix.q, 3)}</strong>.</p> : <p>No interior mixed equilibrium (dominance forces a pure outcome).</p>}
          </div>
        </Card>
      </Section>

      <Section title="The indifference principle at work">
        <Card>
          <Slider label={`Probability the column player plays ${G.cols[0]}`} value={q} min={0} max={1} step={0.01} onChange={setQ} width="w-64" format={(v) => v.toFixed(2)} />
          <p className="mt-2 text-sm tabular-nums text-soft">
            Row’s expected payoff from {G.rows[0]}: <strong className="text-ink">{fmt(expectedRow(G.g, 0, q), 4)}</strong> · from {G.rows[1]}: <strong className="text-ink">{fmt(expectedRow(G.g, 1, q), 4)}</strong>.<br />
            {expectedRow(G.g, 0, q) > expectedRow(G.g, 1, q) ? `Row strictly prefers ${G.rows[0]}.` : expectedRow(G.g, 0, q) < expectedRow(G.g, 1, q) ? `Row strictly prefers ${G.rows[1]}.` : 'Row is exactly indifferent, so any mix is a best response.'}
            {mix && <> Row is indifferent only at q = {fmt(mix.q, 3)}. Column’s expected payoff at row mix p = {fmt(mix.p, 2)}: {fmt(expectedCol(G.g, 0, mix.p), 3)} from {G.cols[0]} and {fmt(expectedCol(G.g, 1, mix.p), 3)} from {G.cols[1]}.</>}
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="Why the prisoner’s dilemma matters">
            <p>Defect is dominant for each player, yet (Defect, Defect) is worse for both than (Cooperate, Cooperate). Individually rational behaviour can be collectively bad: price wars, arms races, overfishing and carbon emissions all have this structure. Repetition, reputation, contracts and punishment change the payoffs and can sustain cooperation.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Thinking a Nash equilibrium is the best outcome for the players (it need not be even Pareto-efficient). Computing your own mix to make <em>yourself</em> indifferent (it is the opponent you make indifferent). Assuming a unique equilibrium: coordination games and chicken have several. Reading the payoff pair in the wrong order (row first, then column).</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion number={1} prompt={<>In the prisoner’s dilemma shown above, what is the Nash equilibrium?</>} options={['(Cooperate, Cooperate)', '(Defect, Defect)', '(Cooperate, Defect)', 'There is none']} answer={1} hint="Defect strictly dominates for both." explain={<>Whatever the other does, Defect pays more (5 &gt; 3 and 1 &gt; 0), so both defect and each gets 1.</>} />
          <NumberQuestion number={2} prompt={<>In matching pennies, with what probability should each player choose Heads in equilibrium?</>} answer={0.5} tolerance={0.001} hint="Make the opponent indifferent." explain={<>Row’s payoff from Heads is q − (1 − q) and from Tails is −q + (1 − q); these are equal when q = ½.</>} />
          <ChoiceQuestion number={3} prompt={<>How many pure-strategy Nash equilibria does the stag hunt have?</>} options={['0', '1', '2', '4']} answer={2} hint="Both-stag and both-hare." explain={<>(Stag, Stag) and (Hare, Hare) are both stable; neither player gains by deviating alone.</>} />
          <ChoiceQuestion number={4} prompt={<>A strictly dominated strategy is one that…</>} options={['Wins on average', 'Does worse than another strategy against every opposing choice', 'Is chosen by the opponent', 'Is always randomised']} answer={1} hint="Think “always worse”." explain={<>If another strategy beats it in every case, a rational player never plays it.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
