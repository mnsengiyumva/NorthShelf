import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { classify, midpoint, pointLinear, revenue, revenueMaxPrice } from '../engines/elasticity'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('elasticity')!

export default function ElasticityModule() {
  const a = 100
  const [b, setB] = useState(2)
  const [P, setP] = useState(35)
  const Q = Math.max(0, a - b * P)
  const e = pointLinear(a, b, P)
  const kind = classify(e)
  const Pstar = revenueMaxPrice(a, b)
  const maxP = a / b
  const [p1, setP1] = useState(10)
  const [q1, setQ1] = useState(100)
  const [p2, setP2] = useState(12)
  const [q2, setQ2] = useState(90)
  const arc = midpoint(p1, q1, p2, q2)

  return (
    <ModuleShell meta={meta}>
      <Section title="How much do buyers react to price?">
        <Prose>
          <p>
            “Demand slopes downward” says only the direction. <strong>Elasticity</strong> measures the <em>size</em> of the reaction. The price elasticity of demand is
          </p>
          <p className="text-ink">E = (% change in quantity demanded) / (% change in price)</p>
          <p>
            It is negative (price and quantity move opposite ways), so we usually discuss its size |E|. Percentages, not raw units, make it comparable between goods: a 1 dollar rise matters for gum but not for a car.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Elastic</strong> (|E| &gt; 1): quantity falls by a larger percent than the price rose. Typical for goods with close substitutes, luxuries, and long time horizons.</li>
            <li><strong>Inelastic</strong> (|E| &lt; 1): quantity barely responds. Typical for necessities (insulin, gasoline in the short run) and goods with no substitutes.</li>
            <li><strong>Unit elastic</strong> (|E| = 1): the percentages match.</li>
          </ul>
        </Prose>
      </Section>

      <Section title="Calculating it: the midpoint method">
        <Prose>
          <p>
            Percent changes depend on the direction you go (from 10 to 12 is +20%, but from 12 to 10 is −16.7%). The <strong>midpoint method</strong> divides each change by the <em>average</em> of the two values, so both directions give the same answer.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Price 1" value={p1} min={1} max={50} onChange={setP1} width="w-32" />
            <Slider label="Quantity 1" value={q1} min={10} max={200} step={5} onChange={setQ1} width="w-32" />
            <Slider label="Price 2" value={p2} min={1} max={50} onChange={setP2} width="w-32" />
            <Slider label="Quantity 2" value={q2} min={10} max={200} step={5} onChange={setQ2} width="w-32" />
          </div>
          {p1 !== p2 ? (
            <p className="mt-3 text-sm tabular-nums text-soft" aria-live="polite">
              %ΔQ = ({q2} − {q1}) / (({q1} + {q2})/2) = {fmt(((q2 - q1) / ((q1 + q2) / 2)) * 100, 4)}% ; %ΔP = ({p2} − {p1}) / (({p1} + {p2})/2) = {fmt(((p2 - p1) / ((p1 + p2) / 2)) * 100, 4)}%.
              {' '}E = <strong className="text-ink">{fmt(arc, 4)}</strong> ({classify(arc)}).
            </p>
          ) : (
            <p className="mt-3 text-sm text-soft">The prices must differ.</p>
          )}
        </Card>
      </Section>

      <Section title="Experiment: elasticity along a straight demand curve">
        <Prose>
          <p>
            A straight-line demand curve has a <em>constant slope</em>, but its elasticity <strong>changes along the curve</strong>. Near the top (high price, small quantity) a small price change is a tiny percent of a large price, while the quantity change is a large percent of a small quantity, so demand is elastic. Near the bottom it is the other way round, so demand is inelastic. |E| = 1 exactly at the midpoint. For Q = a − bP, E = −bP/Q.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Price P" value={P} min={1} max={Math.floor(maxP) - 1} step={1} onChange={setP} width="w-52" />
            <Slider label="Slope parameter b (Q = 100 − bP)" value={b} min={1} max={4} step={0.5} onChange={setB} width="w-52" />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-1 text-sm font-semibold text-ink">Demand curve</p>
              <Plot xDomain={[0, 100]} yDomain={[0, 100]} height={260} label="Linear demand curve with elastic and inelastic regions">
                {({ sx, sy }) => (
                  <>
                    <line x1={sx(0)} y1={sy(maxP)} x2={sx(a)} y2={sy(0)} strokeWidth="2.5" className="stroke-brand" />
                    <line x1={sx(0)} x2={sx(a / 2)} y1={sy(Pstar)} y2={sy(Pstar)} strokeDasharray="4 4" className="stroke-ok" />
                    <text x={sx(a / 2) + 4} y={sy(Pstar) - 4} className="fill-ok text-[11px]">|E| = 1</text>
                    <text x={sx(5)} y={sy(maxP * 0.9)} className="fill-muted text-[11px]">elastic</text>
                    <text x={sx(a * 0.7)} y={sy(maxP * 0.1)} className="fill-muted text-[11px]">inelastic</text>
                    <circle cx={sx(Q)} cy={sy(P)} r="6" className="fill-warn stroke-surface" strokeWidth="2" />
                  </>
                )}
              </Plot>
            </div>
            <div>
              <p className="mb-1 text-sm font-semibold text-ink">Total revenue = P × Q</p>
              <Plot xDomain={[0, maxP]} yDomain={[0, revenue(a, b, Pstar) * 1.15]} height={260} label="Total revenue against price">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <path d={curvePath((p) => revenue(a, b, p), x0, x1, y0, y1, sx, sy, 150)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <line x1={sx(Pstar)} x2={sx(Pstar)} y1={sy(0)} y2={sy(revenue(a, b, Pstar))} strokeDasharray="4 4" className="stroke-ok" />
                    <circle cx={sx(P)} cy={sy(revenue(a, b, P))} r="6" className="fill-warn stroke-surface" strokeWidth="2" />
                  </>
                )}
              </Plot>
            </div>
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
            At P = {P}: Q = {fmt(Q, 4)}, E = −bP/Q = <strong className="text-ink">{fmt(e, 4)}</strong> ({kind}). Revenue = {fmt(revenue(a, b, P), 5)}.
          </p>
          <p className="mt-1 text-sm text-soft">
            {kind === 'elastic' && 'Demand is elastic here: a price CUT would raise total revenue (the quantity gain outweighs the lower price), a price rise would lower it.'}
            {kind === 'inelastic' && 'Demand is inelastic here: a price RISE would raise total revenue (buyers barely react), a price cut would lower it.'}
            {kind === 'unit' && 'Unit elastic: this is the revenue-maximising price. Small changes in price do not change revenue.'}
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="The total-revenue test">
            <p>Elastic: price and revenue move in <em>opposite</em> directions. Inelastic: they move in the <em>same</em> direction. Revenue peaks at |E| = 1, here at P = {fmt(Pstar, 3)}.</p>
          </Note>
          <Note title="What makes demand more elastic?">
            <p>Close substitutes available; the good is a luxury; it takes a big share of the budget; a narrowly defined market (“Pepsi” versus “cola”); a longer time to adjust.</p>
          </Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>Confusing elasticity with slope (a straight line has one slope but many elasticities). Ignoring the minus sign convention: |E| is what you compare with 1. Using raw changes instead of percentages. Using the ordinary percent change instead of the midpoint method on large price changes.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Price rises from $9 to $11 and quantity demanded falls from 110 to 90. Using the midpoint method, what is |E|? (one decimal)</>}
            answer={1}
            tolerance={0.05}
            hint="%ΔQ = 20/100 = 20%. %ΔP = 2/10 = 20%."
            explain={<>Average quantity 100, average price 10: both changes are 20%, so |E| = 1.0, unit elastic.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>A bakery finds that demand for its bread is inelastic. To raise revenue it should…</>}
            options={['Raise the price', 'Cut the price', 'Keep the price the same', 'Cannot tell']}
            answer={0}
            hint="With inelastic demand, quantity falls by a smaller percent than price rises."
            explain={<>If |E| &lt; 1, a price increase lifts revenue since quantity drops proportionally less.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>For Q = 100 − 2P, what price maximises revenue?</>}
            answer={25}
            hint="Revenue is largest where |E| = 1: the midpoint of the demand curve."
            explain={<>The choke price is 50, so the midpoint is P = 25, with Q = 50 and revenue 1250.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>If |E| = 0.5, by about what percent does quantity demanded fall when price rises 10%?</>}
            answer={5}
            hint="%ΔQ = |E| × %ΔP."
            explain={<>0.5 × 10% = 5%.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
