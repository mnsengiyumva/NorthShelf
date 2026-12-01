import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { indifferenceY, mrs, optimum, slutsky, utility } from '../engines/consumer'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('consumer-choice')!

export default function ConsumerModule() {
  const [a, setA] = useState(0.4)
  const [Px, setPx] = useState(2)
  const [Py, setPy] = useState(5)
  const [I, setI] = useState(100)
  const [newPx, setNewPx] = useState(4)
  const p = { a }
  const b = { Px, Py, I }
  const o = optimum(p, b)
  const u = utility(p, o.x, o.y)
  const xMax = I / Px
  const yMax = I / Py
  const sl = slutsky(p, b, newPx)

  return (
    <ModuleShell meta={meta}>
      <Section title="Choosing the best bundle you can afford">
        <Prose>
          <p>
            Every consumer faces two things: what they <em>want</em> and what they can <em>afford</em>. Economists model wants with <strong>utility</strong>, a number that is higher for bundles the person likes more, and affordability with the <strong>budget constraint</strong> P<sub>x</sub>x + P<sub>y</sub>y = I.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>An <strong>indifference curve</strong> connects all bundles that give the same utility. Curves further from the origin are better. They bend toward the origin because people prefer balanced bundles to extremes.</li>
            <li>The slope of an indifference curve is the <strong>marginal rate of substitution (MRS)</strong>: how much y the person would give up to gain one more x and stay equally happy.</li>
            <li>The slope of the budget line is the <strong>price ratio</strong> P<sub>x</sub>/P<sub>y</sub>: how much y the market makes you give up to buy one more x.</li>
          </ul>
          <p>
            The best affordable bundle is where the highest reachable indifference curve just touches the budget line: <strong>MRS = P<sub>x</sub>/P<sub>y</sub></strong> (tangency). If MRS were larger, the consumer values x more than the market charges for it and should buy more x; if smaller, buy less. For Cobb–Douglas preferences U = x<sup>a</sup>y<sup>1−a</sup> the answer is neat: spend the fraction a of income on x and 1 − a on y.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: find the tangency">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Preference for x (a)" value={a} min={0.1} max={0.9} step={0.05} onChange={setA} width="w-40" format={(v) => v.toFixed(2)} />
            <Slider label="Price of x" value={Px} min={1} max={10} step={0.5} onChange={setPx} width="w-36" />
            <Slider label="Price of y" value={Py} min={1} max={10} step={0.5} onChange={setPy} width="w-36" />
            <Slider label="Income" value={I} min={40} max={200} step={10} onChange={setI} width="w-36" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 100]} yDomain={[0, 50]} height={310} label="Budget line, indifference curve and optimal bundle">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={`M${sx(0)} ${sy(yMax)}L${sx(xMax)} ${sy(0)}`} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  {[0.6, 1.5].map((k) => <path key={k} d={curvePath((x) => indifferenceY(p, u * k, x), x0 + 0.5, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="1.3" strokeDasharray="4 4" className="stroke-muted" />)}
                  <path d={curvePath((x) => indifferenceY(p, u, x), x0 + 0.5, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <line x1={sx(o.x)} x2={sx(o.x)} y1={sy(0)} y2={sy(o.y)} strokeDasharray="3 3" className="stroke-ok" />
                  <line x1={sx(0)} x2={sx(o.x)} y1={sy(o.y)} y2={sy(o.y)} strokeDasharray="3 3" className="stroke-ok" />
                  <circle cx={sx(o.x)} cy={sy(o.y)} r="6" className="fill-ok stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Orange: budget line. Blue: the highest indifference curve the budget allows. Grey dashed: a lower curve (affordable but worse) and a higher one (better but unaffordable).</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>x* = aI/P<sub>x</sub> = {a} × {I}/{Px} = <strong className="text-ink">{fmt(o.x, 4)}</strong>; y* = (1 − a)I/P<sub>y</sub> = <strong className="text-ink">{fmt(o.y, 4)}</strong></p>
            <p>Spending: {fmt(Px * o.x, 4)} on x ({fmt((100 * Px * o.x) / I, 3)}% of income) + {fmt(Py * o.y, 4)} on y</p>
            <p>MRS = {fmt(mrs(p, o.x, o.y), 4)} = P<sub>x</sub>/P<sub>y</sub> = {fmt(Px / Py, 4)} ✓</p>
            <p>Utility reached: {fmt(u, 4)}</p>
          </div>
        </Card>
      </Section>

      <Section title="Why demand curves slope down: substitution and income effects">
        <Prose>
          <p>
            When the price of x rises, the consumer buys less x for two distinct reasons. The <strong>substitution effect</strong>: x is now relatively more expensive compared with y, so switch toward y, holding the satisfaction level fixed. The <strong>income effect</strong>: the higher price cuts real purchasing power, so the consumer is effectively poorer and buys less of (normal) goods. Splitting the change this way is the <strong>Slutsky decomposition</strong>. The substitution effect is always negative; the income effect depends on the type of good.
          </p>
        </Prose>
        <Card className="mt-3">
          <Slider label="New price of x" value={newPx} min={0.5} max={10} step={0.5} onChange={setNewPx} width="w-44" />
          <table className="mt-3 w-full max-w-lg border-collapse text-sm tabular-nums">
            <tbody className="text-soft">
              <tr className="border-b border-line"><td className="py-1.5">Quantity of x at the old price {Px}</td><td className="text-ink">{fmt(sl.start, 4)}</td></tr>
              <tr className="border-b border-line"><td className="py-1.5">Substitution effect (same utility, new prices)</td><td className="text-ink">{fmt(sl.substitution, 4)}</td></tr>
              <tr className="border-b border-line"><td className="py-1.5">Income effect (the remaining change)</td><td className="text-ink">{fmt(sl.income, 4)}</td></tr>
              <tr><td className="py-1.5">Quantity of x at the new price {newPx}</td><td className="font-semibold text-ink">{fmt(sl.end, 4)} (total change {fmt(sl.total, 4)})</td></tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">Notice that for Cobb–Douglas preferences the quantity of x depends only on its own price and income, not on the price of y (the share of income spent on each good is fixed).</p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Maximising utility without respecting the budget (the best bundle is always on the budget line when more is better). Reading “MRS = price ratio” as the two curves being equal rather than tangent (same slope at one point). Forgetting that the utility numbers have no meaning on their own: only the ordering matters.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>U = x^0.5 y^0.5, income 120, P<sub>x</sub> = 4, P<sub>y</sub> = 2. How many units of x are optimal?</>} answer={15} hint="Spend half of income on x: 60/4." explain={<>x* = 0.5 × 120/4 = 15, and y* = 0.5 × 120/2 = 30.</>} />
          <ChoiceQuestion number={2} prompt={<>At a bundle, MRS = 3 (the person would trade 3 y for 1 x) but the price ratio P<sub>x</sub>/P<sub>y</sub> = 2. The consumer should…</>} options={['Buy more x and less y', 'Buy more y and less x', 'Change nothing', 'Spend less in total']} answer={0} hint="Compare the value to the person (3 y) with the cost in the market (2 y)." explain={<>x is worth 3 y to the person but costs only 2 y in the market, so buying more x raises utility until MRS falls to 2.</>} />
          <NumberQuestion number={3} prompt={<>Doubling all prices and income together changes the optimal quantity of x by what factor?</>} answer={1} hint="The budget line does not move." explain={<>Factor 1: the budget line is identical, so the choice is unchanged. Demand depends only on relative prices and real income.</>} />
          <ChoiceQuestion number={4} prompt={<>The substitution effect of a price rise on the good itself is…</>} options={['Always negative', 'Always positive', 'Zero for a normal good', 'Could be either']} answer={0} hint="Relative to the other good, it became more expensive." explain={<>Holding utility constant, the consumer always shifts away from the good that became relatively more expensive.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
