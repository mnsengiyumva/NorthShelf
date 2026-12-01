import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { adjust, balancedBudgetMultiplier, consumption, equilibriumIncome, plannedSpending, rounds, spendingMultiplier, taxMultiplier, unplannedInventory } from '../engines/keynes'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('spending-multiplier')!

export default function MultiplierModule() {
  const [mpc, setMpc] = useState(0.8)
  const [G, setG] = useState(300)
  const [T, setT] = useState(250)
  const [I, setI] = useState(200)
  const [Y, setY] = useState(1200)
  const [dG, setDG] = useState(100)
  const e = { a: 100, b: mpc, I, G, T }
  const Ystar = equilibriumIncome(e)
  const e2 = { ...e, G: G + dG }
  const Y2 = equilibriumIncome(e2)
  const k = spendingMultiplier(e)
  const rs = rounds(mpc, dG, 12)
  const path = adjust(e, Y, 14)
  const maxV = 3000

  return (
    <ModuleShell meta={meta}>
      <Section title="Why does $1 of spending create more than $1 of income?">
        <Prose>
          <p>
            One person’s spending is another person’s income. When the government spends an extra $100 on a bridge, the construction workers receive $100 of income. They spend a fraction on groceries, clothes and rent: that fraction is the <strong>marginal propensity to consume (MPC)</strong>. With an MPC of 0.8 they spend $80, which becomes the next person’s income, who spends $64, and so on. The total is a shrinking geometric series:
          </p>
          <p className="text-ink">100 + 80 + 64 + … = 100 / (1 − 0.8) = <strong>500</strong></p>
          <p>
            So the <strong>spending multiplier</strong> is 1/(1 − MPC) = 1/MPS, where MPS = 1 − MPC is the marginal propensity to save. The more people spend of each extra dollar, the bigger the multiplier.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: the Keynesian cross">
        <Prose>
          <p>
            The model: consumption C = a + MPC × (Y − T), and <strong>planned spending</strong> AE = C + I + G. The economy is in equilibrium where income equals planned spending (Y = AE): the 45° line on the graph. Below that point, spending exceeds output, inventories fall and firms produce more; above it, goods pile up unsold and firms cut production.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="MPC" value={mpc} min={0.3} max={0.95} step={0.05} onChange={setMpc} width="w-40" format={(v) => v.toFixed(2)} />
            <Slider label="Government spending G" value={G} min={100} max={600} step={25} onChange={setG} width="w-44" />
            <Slider label="Taxes T" value={T} min={0} max={500} step={25} onChange={setT} width="w-44" />
            <Slider label="Investment I" value={I} min={50} max={400} step={25} onChange={setI} width="w-44" />
            <Slider label="Extra government spending ΔG" value={dG} min={0} max={300} step={25} onChange={setDG} width="w-44" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, maxV]} yDomain={[0, maxV]} height={330} width={520} label="Keynesian cross: planned spending against income and the 45 degree line">
              {({ sx, sy }) => (
                <>
                  <line x1={sx(0)} y1={sy(0)} x2={sx(maxV)} y2={sy(maxV)} strokeWidth="1.5" strokeDasharray="5 4" className="stroke-muted" />
                  <line x1={sx(0)} y1={sy(plannedSpending(e, 0))} x2={sx(maxV)} y2={sy(plannedSpending(e, maxV))} strokeWidth="2.5" className="stroke-brand" />
                  {dG > 0 && <line x1={sx(0)} y1={sy(plannedSpending(e2, 0))} x2={sx(maxV)} y2={sy(plannedSpending(e2, maxV))} strokeWidth="2.5" className="stroke-warn" />}
                  <line x1={sx(Ystar)} x2={sx(Ystar)} y1={sy(0)} y2={sy(Ystar)} strokeDasharray="3 3" className="stroke-brand" />
                  <circle cx={sx(Ystar)} cy={sy(Ystar)} r="5.5" className="fill-brand" />
                  {dG > 0 && (
                    <>
                      <line x1={sx(Y2)} x2={sx(Y2)} y1={sy(0)} y2={sy(Y2)} strokeDasharray="3 3" className="stroke-warn" />
                      <circle cx={sx(Y2)} cy={sy(Y2)} r="5.5" className="fill-warn" />
                    </>
                  )}
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Dashed grey: 45° line (income = spending). Blue: planned spending. Orange: planned spending after ΔG (it shifts up by ΔG, but income rises by more).</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Equilibrium income Y* = (a − MPC·T + I + G)/(1 − MPC) = <strong className="text-ink">{fmt(Ystar, 5)}</strong></p>
            <p>Multiplier = 1/(1 − {fmt(mpc, 2)}) = <strong className="text-ink">{fmt(k, 4)}</strong></p>
            <p>After ΔG = {dG}: Y = {fmt(Y2, 5)}, so ΔY = <strong className="text-ink">{fmt(Y2 - Ystar, 5)}</strong> = {fmt(k, 3)} × {dG}</p>
            <p>Tax multiplier = −MPC/(1 − MPC) = {fmt(taxMultiplier(e), 4)} · balanced budget: {fmt(balancedBudgetMultiplier(e), 3)}</p>
          </div>
        </Card>
      </Section>

      <Section title="The multiplier round by round">
        <Card>
          <div className="flex items-end gap-1" role="img" aria-label="Bar chart: income created in each round of spending">
            {rs.map((v, i) => (
              <div key={i} className="flex flex-1 flex-col items-center">
                <div className="w-full rounded-t bg-brand" style={{ height: `${Math.max(2, (v / Math.max(dG, 1)) * 100)}px` }} />
                <span className="mt-0.5 text-[10px] tabular-nums text-muted">{fmt(v, 3)}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft">
            First {rs.length} rounds add up to <strong className="text-ink">{fmt(rs.reduce((s, x) => s + x, 0), 4)}</strong>; the infinite total is {dG} × {fmt(k, 3)} = <strong className="text-ink">{fmt(dG * k, 4)}</strong>. With a higher MPC the bars shrink more slowly, so the total is larger.
          </p>
        </Card>
      </Section>

      <Section title="Adjusting to equilibrium">
        <Prose>
          <p>Suppose output starts somewhere other than equilibrium. Firms produce what they expected to sell, and next period they match output to the spending they actually saw. Does the economy home in on equilibrium?</p>
        </Prose>
        <Card className="mt-3">
          <Slider label="Starting output Y" value={Y} min={200} max={maxV} step={50} onChange={setY} width="w-52" />
          <Plot xDomain={[0, 14]} yDomain={[0, maxV]} height={230} label="Output over time converging to equilibrium income">
            {({ sx, sy }) => (
              <>
                <line x1={sx(0)} x2={sx(14)} y1={sy(Ystar)} y2={sy(Ystar)} strokeDasharray="5 4" className="stroke-ok" />
                <path d={path.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                {path.map((v, i) => <circle key={i} cx={sx(i)} cy={sy(v)} r="3" className="fill-brand" />)}
              </>
            )}
          </Plot>
          <p className="mt-1 text-sm tabular-nums text-soft">
            At Y = {Y}: planned spending {fmt(plannedSpending(e, Y), 5)}, so unplanned inventory change = {fmt(unplannedInventory(e, Y), 4)} ({unplannedInventory(e, Y) > 0 ? 'goods pile up, so output falls' : 'inventories fall, so output rises'}). Consumption at Y = {fmt(consumption(e, Y), 4)}.
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="Why is the tax multiplier smaller than the spending multiplier?">
            <p>Government spending adds the full ΔG to spending at once. A tax cut of ΔT raises income by ΔT, but households spend only MPC × ΔT of it first; the rest is saved, so the first round is smaller. Hence −MPC/(1 − MPC) is one smaller (in size) than 1/(1 − MPC). Raise G and T together by the same amount and income rises by exactly that amount (the balanced-budget multiplier = 1).</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Using MPS in place of MPC in the formula. Forgetting the tax multiplier is negative. Assuming the multiplier is always large (it depends on the MPC, and real-world leakages such as imports and higher interest rates shrink it). Thinking the model applies when the economy is already at full capacity, where extra spending mostly raises prices.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>The MPC is 0.75. What is the spending multiplier?</>}
            answer={4}
            hint="1/(1 − 0.75)."
            explain={<>1/0.25 = 4.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>With MPC = 0.9, the government increases spending by $50 billion. By how much does equilibrium income rise ($ billion)?</>}
            answer={500}
            hint="Multiplier = 1/(1 − 0.9) = 10."
            explain={<>10 × 50 = $500 billion.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>With MPC = 0.8, taxes are cut by $100. What is the change in equilibrium income?</>}
            answer={400}
            hint="Tax multiplier = −MPC/(1 − MPC) = −4. A cut is a change of −100."
            explain={<>(−4) × (−100) = +400. Smaller than the $500 from a $100 spending increase.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>Actual output is above equilibrium income. Firms will find that…</>}
            options={['Inventories pile up unexpectedly, so they cut production', 'Inventories fall, so they raise production', 'Demand is exactly equal to output', 'Prices must fall to zero']}
            answer={0}
            hint="Compare output with planned spending."
            explain={<>Above equilibrium, planned spending is less than output, so unsold goods accumulate and firms reduce output until Y = AE.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
