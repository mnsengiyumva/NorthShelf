import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { afc, atc, avc, decision, mc, minAtc, minAtcQuantity, minAvc, minAvcQuantity, profit, tc } from '../engines/firm'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('firm-costs')!

export default function FirmCostsModule() {
  const [F, setF] = useState(50)
  const [P, setP] = useState(30)
  const [q, setQ] = useState(5)
  const k = { F, a: 20, b: 6, c: 1 }
  const dec = decision(k, P)
  const qs = minAtcQuantity(k)
  const yMax = 80

  return (
    <ModuleShell meta={meta}>
      <Section title="What does it cost to produce one more?">
        <Prose>
          <p>
            A firm’s <strong>total cost</strong> has two parts. <strong>Fixed costs</strong> (rent, equipment) do not depend on output. <strong>Variable costs</strong> (materials, hourly labour) rise as you produce more. From these come the curves every economics course uses:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Marginal cost (MC)</strong> = extra cost of one more unit = slope of total cost.</li>
            <li><strong>Average total cost (ATC)</strong> = total cost ÷ quantity.</li>
            <li><strong>Average variable cost (AVC)</strong> = variable cost ÷ quantity; <strong>average fixed cost (AFC)</strong> = fixed cost ÷ quantity, which always falls as output rises (“spreading the overhead”).</li>
          </ul>
          <p>
            Costs are U-shaped because of <strong>diminishing marginal returns</strong>: at first, extra workers use the equipment more efficiently, so MC falls. Then they crowd each other and MC rises.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: the cost curves">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Fixed cost F" value={F} min={0} max={150} step={10} onChange={setF} width="w-44" />
            <Slider label="Quantity produced q" value={q} min={0.5} max={12} step={0.5} onChange={setQ} width="w-44" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 12]} yDomain={[0, yMax]} height={320} label="Marginal cost, average total cost and average variable cost curves">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((x) => afc(k, x), x0 + 0.05, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="1.5" strokeDasharray="3 4" className="stroke-muted" />
                  <path d={curvePath((x) => avc(k, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-ok" />
                  <path d={curvePath((x) => atc(k, x), x0 + 0.05, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <path d={curvePath((x) => mc(k, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  <circle cx={sx(minAvcQuantity(k))} cy={sy(minAvc(k))} r="4.5" className="fill-ok" />
                  {qs <= 12 && <circle cx={sx(qs)} cy={sy(minAtc(k))} r="4.5" className="fill-brand" />}
                  <line x1={sx(q)} x2={sx(q)} y1={sy(0)} y2={sy(Math.min(yMax, atc(k, q)))} strokeDasharray="3 3" className="stroke-muted" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted"><span className="text-warn">■</span> MC · <span className="text-brand">■</span> ATC · <span className="text-ok">■</span> AVC · grey dashed: AFC. MC passes through the minimum of both average curves.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2">
            <p>At q = {q}: total cost = <strong className="text-ink">{fmt(tc(k, q), 4)}</strong></p>
            <p>MC = {fmt(mc(k, q), 4)} · ATC = {fmt(atc(k, q), 4)}</p>
            <p>AVC = {fmt(avc(k, q), 4)} · AFC = {fmt(afc(k, q), 4)}</p>
            <p>{mc(k, q) < atc(k, q) ? 'MC < ATC: producing more is pulling the average down.' : 'MC > ATC: producing more is pulling the average up.'}</p>
          </div>
          <p className="mt-2 text-xs text-muted">Why MC crosses the minimum of ATC: the average falls while the new unit costs less than the average, and rises when it costs more (like a test mark pulling your course average up or down). So the average is lowest exactly where the marginal equals it. Efficient scale: q = {fmt(qs, 3)}, ATC = {fmt(minAtc(k), 4)}.</p>
        </Card>
      </Section>

      <Section title="How much should a competitive firm produce?">
        <Prose>
          <p>
            A firm that is a <strong>price taker</strong> sells every unit at the market price P. Each extra unit adds P to revenue (marginal revenue = P) and MC to cost. So keep producing while P &gt; MC, and stop where <strong>P = MC</strong> on the rising part of the MC curve. Then check the <strong>shutdown rule</strong>: if P is below minimum AVC, the firm loses more by producing than by shutting down (it loses only its fixed cost), so it should produce nothing.
          </p>
        </Prose>
        <Card className="mt-3">
          <Slider label="Market price P" value={P} min={5} max={60} step={1} onChange={setP} width="w-52" />
          <div className="mt-3">
            <Plot xDomain={[0, 12]} yDomain={[0, yMax]} height={300} label="Profit maximisation where price equals marginal cost">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((x) => avc(k, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="1.5" className="stroke-ok" opacity="0.6" />
                  <path d={curvePath((x) => atc(k, x), x0 + 0.05, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2" className="stroke-brand" />
                  <path d={curvePath((x) => mc(k, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  <line x1={sx(0)} x2={sx(12)} y1={sy(P)} y2={sy(P)} strokeWidth="2" className="stroke-ink" />
                  {dec.q > 0 && (
                    <>
                      <rect x={sx(0)} y={sy(Math.max(P, atc(k, dec.q)))} width={sx(dec.q) - sx(0)} height={Math.abs(sy(P) - sy(atc(k, dec.q)))} className={P >= atc(k, dec.q) ? 'fill-ok-soft' : 'fill-warn-soft'} opacity="0.8" />
                      <circle cx={sx(dec.q)} cy={sy(P)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                    </>
                  )}
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Black line: price (= marginal revenue). Shaded rectangle: profit (green) or loss (yellow), as (P − ATC) × q.</p>
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
            Decision: <strong className="text-ink">{dec.action}</strong>. {dec.q > 0 ? <>Produce q = {fmt(dec.q, 4)}; profit = ({P} − {fmt(atc(k, dec.q), 4)}) × {fmt(dec.q, 4)} = <strong className="text-ink">{fmt(profit(k, P, dec.q), 4)}</strong>.</> : <>The price is below minimum AVC ({fmt(minAvc(k), 3)}). Producing nothing loses only the fixed cost: profit = −{F}.</>}
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <Note title="P > min ATC"><p>The firm makes a profit. Profit attracts new firms in the long run, which pushes the price down.</p></Note>
          <Note title="min AVC < P < min ATC"><p>The firm loses money but covers its variable costs, and keeps producing in the short run to lose less than the fixed cost.</p></Note>
          <Note title="P < min AVC"><p>Shut down. Every unit loses money even before paying fixed costs.</p></Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>Maximising revenue or minimising average cost instead of setting P = MC. Treating fixed costs as relevant to the short-run production choice (they are sunk). Choosing the P = MC point on the <em>falling</em> part of MC. Confusing “making a loss” with “should shut down”.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Total cost is 500 at 20 units and 540 at 21 units. What is the marginal cost of the 21st unit?</>}
            answer={40}
            hint="MC = change in total cost for one more unit."
            explain={<>540 − 500 = 40.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A firm produces 50 units at a total cost of 1200. What is ATC?</>}
            answer={24}
            hint="ATC = TC / q."
            explain={<>1200 / 50 = 24 per unit.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Average total cost is 24 and marginal cost is 30. If the firm produces one more unit, ATC will…</>}
            options={['Fall', 'Rise', 'Stay the same', 'Cannot tell']}
            answer={1}
            hint="The new unit costs more than the current average."
            explain={<>A marginal cost above the average pulls the average up, just as a score above your course average raises it.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>Price is 12, minimum AVC is 15 and minimum ATC is 22. The firm should…</>}
            options={['Produce where P = MC', 'Shut down', 'Raise output until ATC is lowest', 'Produce more than where P = MC']}
            answer={1}
            hint="Compare the price with minimum AVC."
            explain={<>P &lt; min AVC, so revenue cannot even cover variable costs. Shutting down loses only the fixed cost.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
