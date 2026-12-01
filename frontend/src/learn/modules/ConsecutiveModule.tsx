import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { approxC, concentrations, slowStep, steadyStateB, timeOfMaxB } from '../engines/consecutive'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('consecutive-reactions')!

export default function ConsecutiveModule() {
  const [lk1, setK1] = useState(-0.3)
  const [lk2, setK2] = useState(0.3)
  const k1 = Math.pow(10, lk1)
  const k2 = Math.pow(10, lk2)
  const tmax = timeOfMaxB(k1, k2)
  const T = Math.max(6 / Math.min(k1, k2), 6)
  const peak = concentrations(1, k1, k2, tmax).B

  return (
    <ModuleShell meta={meta}>
      <Section title="Mechanisms: reactions happen in steps">
        <Prose>
          <p>
            Most reactions are not single collisions. They are sequences of <strong>elementary steps</strong> with <strong>intermediates</strong> that are made and then used up. The simplest chain is A → B → C with first-order rate constants k₁ and k₂. Writing the rate laws:
          </p>
          <p className="text-ink">d[A]/dt = −k₁[A], d[B]/dt = k₁[A] − k₂[B], d[C]/dt = k₂[B]</p>
          <p>
            The first equation gives [A] = [A]₀e<sup>−k₁t</sup>. Substituting into the second gives a linear first-order ODE for [B] that is solved with an integrating factor:
          </p>
          <p className="text-ink">[B](t) = [A]₀ k₁/(k₂ − k₁) · (e<sup>−k₁t</sup> − e<sup>−k₂t</sup>), and [C] = [A]₀ − [A] − [B]</p>
          <p>
            The intermediate B rises and then falls, with its maximum at t = ln(k₂/k₁)/(k₂ − k₁). The product C starts slowly, because it needs B to build up first (an “induction period”), then rises.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: fast first step, slow second step (and vice versa)">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="k₁ (log scale)" value={lk1} min={-2} max={1.5} step={0.05} onChange={setK1} width="w-56" format={() => fmt(k1, 3)} />
            <Slider label="k₂ (log scale)" value={lk2} min={-2} max={1.5} step={0.05} onChange={setK2} width="w-56" format={() => fmt(k2, 3)} />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, T]} yDomain={[0, 1.02]} height={290} label="Concentrations of A, B and C over time">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((t) => concentrations(1, k1, k2, t).A, x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <path d={curvePath((t) => concentrations(1, k1, k2, t).B, x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  <path d={curvePath((t) => concentrations(1, k1, k2, t).C, x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-ok" />
                  <path d={curvePath((t) => steadyStateB(1, k1, k2, t), x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="1.5" strokeDasharray="4 4" className="stroke-warn" />
                  <circle cx={sx(tmax)} cy={sy(peak)} r="5" className="fill-warn" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted"><span className="text-brand">■</span> A · <span className="text-warn">■</span> B (the intermediate) · <span className="text-ok">■</span> C (product). Dashed orange: the steady-state approximation for B.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>k₁ = {fmt(k1, 3)}, k₂ = {fmt(k2, 3)} → slower step: <strong className="text-ink">{slowStep(k1, k2)}</strong></p>
            <p>[B] peaks at t = ln(k₂/k₁)/(k₂ − k₁) = <strong className="text-ink">{fmt(tmax, 3)}</strong> with [B]<sub>max</sub> = {fmt(peak, 3)}</p>
            <p>At t = {fmt(T / 2, 3)}: [C] exact {fmt(concentrations(1, k1, k2, T / 2).C, 4)}; “rate-determining step only” {fmt(approxC(1, Math.min(k1, k2), T / 2), 4)}</p>
          </div>
        </Card>
      </Section>

      <Section title="Two big approximations chemists use">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Rate-determining step">
            <p>If one step is much slower than the others, it is a bottleneck and the overall rate is simply that step’s rate. Set k₁ = 0.3 and k₂ = 20 and C appears as soon as B is made, so [C] ≈ [A]₀(1 − e<sup>−k₁t</sup>): the second step is invisible. Swap them (slow second step) and B piles up first and C forms at k₂.</p>
          </Note>
          <Note title="Steady-state approximation (SSA)">
            <p>If B is very reactive (k₂ ≫ k₁), it never builds up: it is consumed as fast as it forms. Then d[B]/dt ≈ 0, so k₁[A] = k₂[B] and [B] ≈ (k₁/k₂)[A]. This turns a differential equation into algebra, and it is how rate laws for complicated mechanisms (enzymes, chain reactions) are derived. Slide k₂ high and the dashed curve lies on top of the exact one; make k₁ and k₂ similar and it fails badly.</p>
          </Note>
        </div>
        <Prose>
          <p className="mt-3">
            Check the SSA yourself: at k₁ = 0.1, k₂ = 10 the exact [B] at t = 5 is {fmt(concentrations(1, 0.1, 10, 5).B, 5)} and the SSA gives {fmt(steadyStateB(1, 0.1, 10, 5), 5)}, a {fmt(100 * Math.abs(steadyStateB(1, 0.1, 10, 5) / concentrations(1, 0.1, 10, 5).B - 1), 2)}% difference. At k₁ = 1, k₂ = 1.2 the same test is off by {fmt(100 * Math.abs(steadyStateB(1, 1, 1.2, 2) / concentrations(1, 1, 1.2, 2).B - 1), 3)}%.
          </p>
        </Prose>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Assuming the overall rate is the sum or product of all steps (it is controlled by the slowest). Using the steady-state approximation when the intermediate is not short-lived. Forgetting the special case k₁ = k₂ (the formula has 0/0; the limit is [A]₀k₁te<sup>−k₁t</sup>). Writing the rate law from the overall equation instead of the elementary steps.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>For A → B → C with k₁ = 2 s⁻¹ and k₂ = 0.5 s⁻¹, at what time is [B] maximal (s, two decimals)?</>} answer={0.92} tolerance={0.01} hint="t = ln(k₂/k₁)/(k₂ − k₁) = ln(0.25)/(−1.5)." explain={<>ln(0.25) = −1.386; divided by −1.5 gives 0.924 s.</>} />
          <ChoiceQuestion number={2} prompt={<>In A → B → C, k₁ = 0.01 and k₂ = 5. What limits the rate at which C appears?</>} options={['The first step, because it is far slower', 'The second step, because it is faster', 'Both equally', 'Neither']} answer={0} hint="The slow step is the bottleneck." explain={<>B is consumed almost as fast as it forms, so C forms at about the rate A disappears: k₁ governs.</>} />
          <NumberQuestion number={3} prompt={<>Using the steady-state approximation with k₁ = 0.2, k₂ = 20 and [A] = 0.5 M, what is [B] (M, three decimals)?</>} answer={0.005} tolerance={0.0005} hint="[B] = (k₁/k₂)[A]." explain={<>(0.2/20) × 0.5 = 0.005 M.</>} />
          <ChoiceQuestion number={4} prompt={<>Which statement about the intermediate B is true?</>} options={['Its concentration always increases', 'It rises to a maximum then falls', 'It is always at steady state', 'It never forms']} answer={1} hint="It is made from A and used up to make C." explain={<>B is produced at first (A is plentiful) and then consumed as A runs out, so its concentration peaks.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
