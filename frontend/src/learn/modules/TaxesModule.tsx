import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { equilibrium, type Market } from '../engines/market'
import { revenueMaxTax, withTax } from '../engines/taxes'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('taxes-surplus')!

export default function TaxesModule() {
  const [t, setT] = useState(10)
  const [b, setB] = useState(2) // demand steepness: Qd = 100 - bP
  const [d, setD] = useState(1) // supply steepness: Qs = 10 + dP
  const m: Market = { a: 100, b, c: 10, d }
  const e = equilibrium(m)
  const r = withTax(m, t)
  const tStar = revenueMaxTax(m)
  const D = (q: number) => (m.a - q) / m.b
  const S = (q: number) => (q - m.c) / m.d
  const poly = (sx: (x: number) => number, sy: (y: number) => number, pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join('') + 'Z'

  return (
    <ModuleShell meta={meta}>
      <Section title="Who gains from trade? Surplus">
        <Prose>
          <p>
            Every buyer has a maximum they would pay; the price they actually pay is usually lower. The gap is <strong>consumer surplus</strong>: the area under the demand curve and above the price. Every seller has a minimum they would accept; the gap between the price received and that minimum is <strong>producer surplus</strong>: the area above the supply curve and under the price. <strong>Total surplus</strong> (consumer + producer) measures the gains from trade. The free-market equilibrium makes it as large as possible.
          </p>
          <p>
            A <strong>tax</strong> puts a wedge between what buyers pay and what sellers keep. It raises government revenue, but it also stops some trades that would have benefited both sides. The lost surplus, which nobody gets, is the <strong>deadweight loss</strong>.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: tax a good">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Tax per unit t" value={t} min={0} max={30} step={1} onChange={setT} width="w-48" />
            <Slider label="Demand steepness b (higher: buyers more price-sensitive)" value={b} min={0.5} max={4} step={0.5} onChange={setB} width="w-56" />
            <Slider label="Supply steepness d (higher: sellers more price-sensitive)" value={d} min={0.5} max={4} step={0.5} onChange={setD} width="w-56" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 110]} yDomain={[0, 65]} height={330} label="Supply and demand with a per-unit tax and the resulting areas">
              {({ sx, sy }) => (
                <>
                  {/* consumer surplus */}
                  <path d={poly(sx, sy, [[0, D(0)], [r.Q, D(r.Q)], [r.Q, r.Pc], [0, r.Pc]])} className="fill-brand-soft" opacity="0.9" />
                  {/* producer surplus */}
                  <path d={poly(sx, sy, [[0, Math.max(r.Pp, 0)], [r.Q, r.Pp], [r.Q, S(r.Q)], [Math.max(m.c, 0), S(Math.max(m.c, 0))]])} className="fill-ok-soft" opacity="0.9" />
                  {/* tax revenue */}
                  <path d={poly(sx, sy, [[0, r.Pc], [r.Q, r.Pc], [r.Q, r.Pp], [0, r.Pp]])} className="fill-warn-soft" opacity="0.95" />
                  {/* deadweight loss */}
                  {t > 0 && <path d={poly(sx, sy, [[r.Q, r.Pc], [e.Q, e.P], [r.Q, r.Pp]])} className="fill-warn" opacity="0.55" />}
                  <line x1={sx(0)} y1={sy(D(0))} x2={sx(m.a)} y2={sy(0)} strokeWidth="2.5" className="stroke-brand" />
                  <line x1={sx(Math.max(m.c, 0))} y1={sy(S(Math.max(m.c, 0)))} x2={sx(110)} y2={sy(S(110))} strokeWidth="2.5" className="stroke-warn" />
                  <circle cx={sx(e.Q)} cy={sy(e.P)} r="4.5" className="fill-ink" />
                  <circle cx={sx(r.Q)} cy={sy(r.Pc)} r="4.5" className="fill-brand" />
                  <circle cx={sx(r.Q)} cy={sy(r.Pp)} r="4.5" className="fill-warn" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Blue: consumer surplus. Green: producer surplus. Yellow: tax revenue. Red triangle: deadweight loss. The vertical gap at the new quantity is the tax.</p>
          </div>
          <div className="mt-3 grid gap-2 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Without tax: P = {fmt(e.P, 4)}, Q = {fmt(e.Q, 4)}</p>
            <p>With tax: buyers pay <strong className="text-ink">{fmt(r.Pc, 4)}</strong>, sellers keep <strong className="text-ink">{fmt(r.Pp, 4)}</strong>, Q = <strong className="text-ink">{fmt(r.Q, 4)}</strong></p>
            <p>Buyers bear {fmt(r.buyerBurden, 3)} of the {t} tax ({fmt(100 * r.buyerShare, 3)}%); sellers bear {fmt(r.sellerBurden, 3)} ({fmt(100 * r.sellerShare, 3)}%)</p>
            <p>Government revenue = t × Q = <strong className="text-ink">{fmt(r.revenue, 4)}</strong></p>
            <p>Consumer surplus {fmt(r.csBefore, 4)} → {fmt(r.csAfter, 4)}</p>
            <p>Producer surplus {fmt(r.psBefore, 4)} → {fmt(r.psAfter, 4)}</p>
            <p className="sm:col-span-2">Deadweight loss = ½ × t × ΔQ = ½ × {t} × {fmt(e.Q - r.Q, 4)} = <strong className="text-ink">{fmt(r.dwl, 4)}</strong>. Check: lost surplus {fmt(r.csBefore + r.psBefore - r.csAfter - r.psAfter, 4)} = revenue {fmt(r.revenue, 4)} + DWL {fmt(r.dwl, 4)}.</p>
          </div>
        </Card>
      </Section>

      <Section title="Three lessons about taxes">
        <div className="grid gap-4 md:grid-cols-3">
          <Note title="1. Incidence depends on elasticity, not on who sends the cheque">
            <p>The side that is <em>less</em> price-sensitive bears more of the tax. Make b large (buyers very elastic) and the buyers’ share shrinks; make d large and the sellers’ share shrinks. Taxing sellers or buyers gives the same economic result.</p>
          </Note>
          <Note title="2. Deadweight loss grows with the square of the tax">
            <p>Doubling the tax quadruples the DWL (the triangle gets twice as wide <em>and</em> twice as tall). It is also larger when supply and demand are more elastic, since more trades are discouraged. This is why economists prefer broad, low taxes.</p>
          </Note>
          <Note title="3. Revenue is hump-shaped">
            <p>Revenue t × Q rises with t at first, then falls as Q shrinks. For this market it peaks at t = <strong>{fmt(tStar, 3)}</strong>. A tax above that raises <em>less</em> revenue while doing more damage.</p>
          </Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>Thinking the legal payer bears the whole tax. Forgetting that the tax wedge shrinks the quantity traded. Counting tax revenue as a loss (it is transferred to the government; only the triangle is wasted). Computing the triangle’s base as the price change instead of the tax, and its height as the quantity change.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A $6 tax per unit shrinks the quantity traded from 40 to 36. What is the deadweight loss?</>}
            answer={12}
            hint="DWL = ½ × tax × reduction in quantity."
            explain={<>½ × 6 × 4 = 12.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>The same tax raises how much government revenue?</>}
            answer={216}
            hint="Revenue = tax × new quantity."
            explain={<>6 × 36 = 216.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Demand for cigarettes is very inelastic and supply is fairly elastic. A tax on cigarettes will be borne mostly by…</>}
            options={['Sellers', 'Buyers', 'Equally by both', 'The government']}
            answer={1}
            hint="The less elastic side cannot escape the tax."
            explain={<>Buyers have few alternatives (inelastic), so the price they pay rises by nearly the whole tax.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>If a tax is doubled, the deadweight loss…</>}
            options={['Doubles', 'Quadruples', 'Stays the same', 'Halves']}
            answer={1}
            hint="Base doubles, height doubles."
            explain={<>DWL ∝ t², so doubling t multiplies DWL by four.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
