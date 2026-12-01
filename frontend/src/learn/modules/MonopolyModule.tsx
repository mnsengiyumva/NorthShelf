import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { competitiveQ, deadweightLoss, elasticityAt, lerner, marginalRevenue, monopolyP, monopolyProfit, monopolyQ, perfectDiscriminationProfit, price, profit } from '../engines/monopoly'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('monopoly')!

export default function MonopolyModule() {
  const [a, setA] = useState(100)
  const [b, setB] = useState(2)
  const [c, setC] = useState(20)
  const [q, setQ] = useState(20)
  const m = { a, b, c }
  const Qm = monopolyQ(m)
  const Pm = monopolyP(m)
  const Qc = competitiveQ(m)
  const poly = (sx: (x: number) => number, sy: (y: number) => number, pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join('') + 'Z'

  return (
    <ModuleShell meta={meta}>
      <Section title="One seller, and the power to set the price">
        <Prose>
          <p>
            A competitive firm takes the market price as given. A <strong>monopolist</strong> is the only seller, so it faces the whole downward-sloping demand curve and must <em>lower the price on every unit</em> to sell one more. That makes its <strong>marginal revenue</strong> less than the price: selling one more unit earns the new price P on that unit, but loses revenue on all the units that could have sold at the higher price. For linear demand P = a − bQ, revenue is PQ = aQ − bQ², so
          </p>
          <p className="text-ink">MR = a − 2bQ (twice as steep as demand)</p>
          <p>
            Like every firm, the monopolist maximises profit by producing where <strong>MR = MC</strong> (extra revenue equals extra cost). But because MR lies below demand, the price it charges is read off the <em>demand</em> curve at that quantity: <strong>higher than MC, and with less output than a competitive market</strong> would supply.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: find the monopoly outcome">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Demand intercept a" value={a} min={60} max={150} step={5} onChange={setA} width="w-40" />
            <Slider label="Demand slope b" value={b} min={1} max={4} step={0.25} onChange={setB} width="w-40" />
            <Slider label="Marginal cost c" value={c} min={0} max={60} step={2} onChange={setC} width="w-40" />
            <Slider label="Try quantity Q" value={q} min={1} max={Math.floor(a / b) - 1} onChange={setQ} width="w-48" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 80]} yDomain={[0, 150]} height={320} label="Monopoly: demand, marginal revenue, marginal cost, deadweight loss">
              {({ sx, sy }) => (
                <>
                  <path d={poly(sx, sy, [[Qm, price(m, Qm)], [Qc, c], [Qm, c]])} className="fill-warn" opacity="0.5" />
                  <path d={poly(sx, sy, [[0, Pm], [Qm, Pm], [Qm, c], [0, c]])} className="fill-ok-soft" opacity="0.9" />
                  <line x1={sx(0)} y1={sy(a)} x2={sx(a / b)} y2={sy(0)} strokeWidth="2.5" className="stroke-brand" />
                  <line x1={sx(0)} y1={sy(a)} x2={sx(a / (2 * b))} y2={sy(0)} strokeWidth="2.5" className="stroke-ink" />
                  <line x1={sx(0)} x2={sx(80)} y1={sy(c)} y2={sy(c)} strokeWidth="2.5" className="stroke-warn" />
                  <circle cx={sx(Qm)} cy={sy(Pm)} r="6" className="fill-ok stroke-surface" strokeWidth="2" />
                  <circle cx={sx(Qc)} cy={sy(c)} r="5" className="fill-muted" />
                  <circle cx={sx(q)} cy={sy(price(m, q))} r="5" className="fill-brand" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted"><span className="text-brand">■</span> demand · <span className="text-ink">■</span> marginal revenue · <span className="text-warn">■</span> marginal cost. Green: monopoly profit. Red triangle: deadweight loss. Green dot: the monopoly choice. Grey dot: the competitive outcome (P = MC).</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Monopoly: MR = MC → {a} − {2 * b}Q = {c}, so Q<sub>m</sub> = <strong className="text-ink">{fmt(Qm, 4)}</strong>, P<sub>m</sub> = <strong className="text-ink">{fmt(Pm, 4)}</strong></p>
            <p>Competitive: P = MC = {c}, Q<sub>c</sub> = {fmt(Qc, 4)} (twice Q<sub>m</sub>)</p>
            <p>Monopoly profit = ({fmt(Pm, 4)} − {c}) × {fmt(Qm, 4)} = <strong className="text-ink">{fmt(monopolyProfit(m), 4)}</strong></p>
            <p>Deadweight loss = (a − c)²/8b = <strong className="text-ink">{fmt(deadweightLoss(m), 4)}</strong></p>
            <p>At your Q = {q}: price {fmt(price(m, q), 4)}, MR {fmt(marginalRevenue(m, q), 4)}, profit {fmt(profit(m, q), 4)} {q === Math.round(Qm) ? '(at the maximum)' : ''}</p>
            <p>Markup: Lerner index (P − MC)/P = {fmt(lerner(m), 3)} = 1/|E| where |E| = {fmt(Math.abs(elasticityAt(m, Qm)), 3)}</p>
          </div>
        </Card>
      </Section>

      <Section title="Why monopoly is inefficient, and what can be done">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Deadweight loss">
            <p>Between Q<sub>m</sub> and Q<sub>c</sub> there are buyers willing to pay more than the cost of producing, yet no trade happens because the monopolist would have to cut the price on all units. The lost gains from trade (the red triangle) go to nobody. With linear demand and constant MC, the monopoly captures exactly <strong>3/4</strong> of the potential total surplus ({fmt(0.75 * 0.5 * Qc * (a - c), 4)} of {fmt(0.5 * Qc * (a - c), 4)}).</p>
          </Note>
          <Note title="Price discrimination">
            <p>A monopolist who could charge each buyer exactly their maximum willingness to pay (perfect price discrimination) would sell up to Q<sub>c</sub> and take all the surplus: profit {fmt(perfectDiscriminationProfit(m), 4)} versus {fmt(monopolyProfit(m), 4)}. Efficient, but all the gains go to the seller. Student discounts and airline fares are partial versions.</p>
          </Note>
          <Note title="Policy responses">
            <p>Competition law (blocking mergers), regulating the price at or near MC (utilities, but the firm may then lose money if MC is below average cost), public ownership, or encouraging entry. Patents deliberately grant a temporary monopoly to reward innovation.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Reading the price off the MR curve (it is read off demand). Believing a monopolist can charge any price it likes (it chooses a point on the demand curve: a higher price means fewer sales). Forgetting that the monopolist never operates where demand is inelastic (there MR is negative).</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>Demand is P = 100 − 2Q and MC = 20. What quantity maximises monopoly profit?</>} answer={20} hint="MR = 100 − 4Q = 20." explain={<>4Q = 80, so Q = 20. The price is 100 − 2(20) = 60.</>} />
          <NumberQuestion number={2} prompt={<>What is the monopoly profit in that market?</>} answer={800} hint="(P − MC) × Q = (60 − 20) × 20." explain={<>40 × 20 = 800.</>} />
          <NumberQuestion number={3} prompt={<>What is the deadweight loss in that market?</>} answer={400} hint="(a − c)²/(8b) = 80²/16." explain={<>6400/16 = 400. Competitive output would be 40, twice the monopoly quantity.</>} />
          <ChoiceQuestion number={4} prompt={<>Why is a monopolist’s marginal revenue below its price?</>} options={['It has high costs', 'To sell more it must cut the price on all units, not only the extra one', 'Governments tax monopolies', 'Marginal revenue equals price for every firm']} answer={1} hint="Think about the units that would have sold at the higher price." explain={<>Selling an extra unit gains the new price on that unit but loses revenue on the units previously sold at the higher price.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
