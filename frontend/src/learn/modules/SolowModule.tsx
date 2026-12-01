import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { breakEven, convergenceRate, goldenRuleS, halfGapTime, investment, output, path, steadyC, steadyK, steadyY } from '../engines/solow'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('solow-growth')!

export default function SolowModule() {
  const [s, setS] = useState(0.25)
  const [alpha, setAlpha] = useState(0.33)
  const [nn, setNn] = useState(0.01)
  const [delta, setDelta] = useState(0.05)
  const [k0, setK0] = useState(1)
  const p = { s, alpha, n: nn, delta }
  const ks = steadyK(p)
  const T = 150
  const pth = path(p, k0, T, 0.1)
  const kmax = Math.max(ks * 2, k0 * 1.1, 5)
  const sGold = goldenRuleS(p)
  const cOfS = (sv: number) => steadyC({ ...p, s: sv })

  return (
    <ModuleShell meta={meta}>
      <Section title="Why are some countries rich? Start with capital accumulation">
        <Prose>
          <p>
            The Solow model describes an economy with output per worker y = k<sup>α</sup> (a Cobb–Douglas production function in capital per worker k, with 0 &lt; α &lt; 1 so that each extra unit of capital adds less). People save a fixed fraction s of output, so investment per worker is sk<sup>α</sup>. Capital is lost to depreciation (rate δ) and diluted by population growth (rate n), so a per-worker stock needs <strong>break-even investment (n + δ)k</strong> to stay constant. Therefore
          </p>
          <p className="text-ink">dk/dt = s k<sup>α</sup> − (n + δ)k</p>
          <p>
            When k is low, the investment curve is above the break-even line and capital grows; when k is high, the line wins and capital falls. They cross at the <strong>steady state</strong> where dk/dt = 0:
          </p>
          <p className="text-ink">k* = (s/(n + δ))<sup>1/(1−α)</sup>, y* = k*<sup>α</sup>, c* = (1 − s)y*</p>
          <p>
            The steady state is stable: any economy converges to it, at a rate (1 − α)(n + δ) per year (close to 4% a year for typical values, so the gap halves in about 17 years). Key predictions: a higher saving rate raises the level of income (not the growth rate in the long run); countries with higher population growth are poorer; and poor countries with the same fundamentals grow faster (conditional convergence). Long-run per-capita growth requires technology growth, which the basic model leaves outside.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: the saving rate and the steady state">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Saving rate s" value={s} min={0.05} max={0.7} step={0.01} onChange={setS} width="w-40" format={(v) => v.toFixed(2)} />
            <Slider label="Capital share α" value={alpha} min={0.2} max={0.6} step={0.01} onChange={setAlpha} width="w-40" format={(v) => v.toFixed(2)} />
            <Slider label="Population growth n" value={nn} min={0} max={0.04} step={0.005} onChange={setNn} width="w-40" format={(v) => v.toFixed(3)} />
            <Slider label="Depreciation δ" value={delta} min={0.02} max={0.1} step={0.005} onChange={setDelta} width="w-40" format={(v) => v.toFixed(3)} />
            <Slider label="Initial capital k₀" value={k0} min={0.2} max={40} step={0.2} onChange={setK0} width="w-40" />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Investment against break-even</p>
              <Plot xDomain={[0, kmax]} yDomain={[0, Math.max(0.5, output(p, kmax) * 1.05)]} height={260} label="Investment and break-even investment against capital per worker">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <path d={curvePath((k) => output(p, k), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="1.5" strokeDasharray="4 4" className="stroke-muted" />
                    <path d={curvePath((k) => investment(p, k), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <path d={curvePath((k) => breakEven(p, k), x0, x1, y0, y1, sx, sy, 20)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                    <line x1={sx(ks)} x2={sx(ks)} y1={sy(0)} y2={sy(investment(p, ks))} strokeDasharray="3 3" className="stroke-ok" />
                    <circle cx={sx(ks)} cy={sy(investment(p, ks))} r="5.5" className="fill-ok stroke-surface" strokeWidth="2" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted"><span className="text-brand">■</span> Investment sk<sup>α</sup> · <span className="text-warn">■</span> break-even (n+δ)k · grey dashed: output k<sup>α</sup> · green: steady state.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Capital over time</p>
              <Plot xDomain={[0, T]} yDomain={[0, kmax]} height={260} label="Capital per worker converging to the steady state">
                {({ sx, sy, x0, x1 }) => (
                  <>
                    <line x1={sx(x0)} x2={sx(x1)} y1={sy(ks)} y2={sy(ks)} strokeDasharray="5 4" className="stroke-ok" />
                    <path d={pth.map((k, i) => `${i ? 'L' : 'M'}${sx(i * 0.1).toFixed(1)} ${sy(Math.min(k, kmax)).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">Fast at first, slower as it nears k*. Starting above or below, it converges.</p>
            </div>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>k* = (s/(n+δ))<sup>1/(1−α)</sup> = <strong className="text-ink">{fmt(ks, 4)}</strong>; y* = <strong className="text-ink">{fmt(steadyY(p), 4)}</strong>; c* = {fmt(steadyC(p), 4)}</p>
            <p>Convergence rate (1−α)(n+δ) = {fmt(convergenceRate(p), 4)} per year; the gap to k* halves in <strong className="text-ink">{fmt(halfGapTime(p), 3)} years</strong></p>
          </div>
        </Card>
      </Section>

      <Section title="Is saving more always better? The golden rule">
        <Card>
          <p className="text-sm text-soft">Steady-state consumption c* = (1 − s)y* is what people actually enjoy. Saving more raises y* but leaves less of it to consume.</p>
          <Plot xDomain={[0, 1]} yDomain={[0, Math.max(0.1, cOfS(sGold) * 1.1)]} height={230} label="Steady-state consumption against the saving rate">
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <>
                <path d={curvePath((sv) => (sv <= 0 ? 0 : cOfS(sv)), x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                <circle cx={sx(sGold)} cy={sy(cOfS(sGold))} r="5.5" className="fill-ok stroke-surface" strokeWidth="2" />
                <circle cx={sx(s)} cy={sy(cOfS(s))} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
              </>
            )}
          </Plot>
          <p className="mt-2 text-sm tabular-nums text-soft">Consumption peaks at s = α = <strong className="text-ink">{fmt(sGold, 3)}</strong> (the <strong>golden-rule</strong> saving rate), where it equals {fmt(cOfS(sGold), 4)}. Your current s = {fmt(s, 2)} gives {fmt(cOfS(s), 4)}: {s > sGold ? 'dynamically inefficient: you could consume more now and later by saving less' : 'saving more would raise long-run consumption (but costs consumption during the transition)'}.</p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Saying a higher saving rate causes permanent faster growth (it raises the level and causes temporary growth). Forgetting population growth dilutes capital, so the break-even line is (n + δ)k and not δk. Confusing total and per-worker quantities. Concluding that maximum saving is best: consumption, not output, is welfare. Ignoring that without technological progress, per-capita growth ends at the steady state.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>s = 0.3, α = 0.5, n = 0.01, δ = 0.05. What is steady-state capital per worker k*?</>} answer={25} tolerance={0.1} hint="k* = (s/(n+δ))^(1/(1−α)) = (0.3/0.06)²." explain={<>0.3/0.06 = 5, and 5<sup>1/0.5</sup> = 5² = 25.</>} />
          <NumberQuestion number={2} prompt={<>For that economy, what is steady-state output per worker y* = k*^α?</>} answer={5} tolerance={0.05} hint="√25." explain={<>25<sup>0.5</sup> = 5.</>} />
          <ChoiceQuestion number={3} prompt={<>If an economy’s capital is below the steady state, then…</>} options={['Investment exceeds break-even investment and k rises', 'Investment is below break-even and k falls', 'k stays constant', 'Output falls']} answer={0} hint="Diminishing returns make the investment curve higher at low k." explain={<>At low k the average product k^(α−1) is large, so sk^α &gt; (n + δ)k and capital accumulates.</>} />
          <NumberQuestion number={4} prompt={<>With α = 0.35, what saving rate maximises steady-state consumption (golden rule)?</>} answer={0.35} tolerance={0.005} hint="s equals the capital share." explain={<>In the Cobb–Douglas Solow model, the golden-rule saving rate is s = α.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
