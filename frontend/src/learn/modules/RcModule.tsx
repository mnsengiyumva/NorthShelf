import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { btnSecondary } from '../../ui'
import { capacitorEnergy, charging, currentRC, discharging, heatInResistor, tauRC, timeToFraction } from '../engines/rc'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('rc-transients')!

export default function RcModule() {
  const [R, setR] = useState(2)
  const [C, setC] = useState(100)
  const [V0, setV0] = useState(12)
  const [mode, setMode] = useState<'charge' | 'discharge'>('charge')
  const [t, setT] = useState(0.3)
  const tau = tauRC(R * 1000, C * 1e-6)
  const Vc = (x: number) => (mode === 'charge' ? charging(V0, tau, x) : discharging(V0, tau, x))
  const Tmax = 5 * tau
  const [fr, setFr] = useState(0.95)
  const Ecap = capacitorEnergy(C * 1e-6, V0)

  return (
    <ModuleShell meta={meta}>
      <Section title="Why a capacitor takes time to charge">
        <Prose>
          <p>
            A capacitor stores charge Q = CV. When a battery V₀ charges one through a resistor R, the current is set by the voltage across the resistor, I = (V₀ − V<sub>c</sub>)/R, and the current is also the rate at which charge flows onto the capacitor, I = C dV<sub>c</sub>/dt. Combining the two gives a first-order linear ODE:
          </p>
          <p className="text-ink">RC dV<sub>c</sub>/dt = V₀ − V<sub>c</sub></p>
          <p>
            The right-hand side shrinks as the capacitor fills, so the charging slows: the rate of change is proportional to the amount still missing. That is the signature of exponential approach. With V<sub>c</sub>(0) = 0 the solution is
          </p>
          <p className="text-ink">V<sub>c</sub>(t) = V₀(1 − e<sup>−t/τ</sup>), I(t) = (V₀/R) e<sup>−t/τ</sup>, with the <strong>time constant τ = RC</strong></p>
          <p>
            After one τ the capacitor reaches 63.2% of V₀; after 3τ, 95%; after 5τ, 99.3%. Discharging through R follows dV<sub>c</sub>/dt = −V<sub>c</sub>/RC, so V<sub>c</sub> = V₀e<sup>−t/τ</sup>: 36.8% left after one τ. The same mathematics governs RL circuits (τ = L/R), radioactive decay, Newton’s law of cooling and drug elimination.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: charge and discharge">
        <div className="mb-3 flex gap-2" role="group" aria-label="Mode">
          {(['charge', 'discharge'] as const).map((k) => <button key={k} type="button" aria-pressed={mode === k} className={`${btnSecondary} ${mode === k ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setMode(k)}>{k === 'charge' ? 'Charging' : 'Discharging'}</button>)}
        </div>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="R (kΩ)" value={R} min={0.5} max={10} step={0.5} onChange={setR} width="w-36" />
            <Slider label="C (µF)" value={C} min={10} max={500} step={10} onChange={setC} width="w-36" />
            <Slider label="V₀ (V)" value={V0} min={3} max={24} onChange={setV0} width="w-36" />
            <Slider label="Time t (s)" value={t} min={0} max={Tmax} step={Tmax / 100} onChange={setT} width="w-48" format={(v) => v.toFixed(3)} />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Capacitor voltage</p>
              <Plot xDomain={[0, Tmax]} yDomain={[0, V0 * 1.05]} height={240} label="Capacitor voltage against time">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    {[1, 2, 3, 4, 5].map((k) => <line key={k} x1={sx(k * tau)} x2={sx(k * tau)} y1={sy(0)} y2={sy(V0)} strokeDasharray="2 4" className="stroke-muted" opacity="0.6" />)}
                    <path d={curvePath(Vc, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <circle cx={sx(Math.min(t, Tmax))} cy={sy(Vc(Math.min(t, Tmax)))} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">Vertical dotted lines at τ, 2τ, … 5τ.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Current</p>
              <Plot xDomain={[0, Tmax]} yDomain={[0, ((V0 / (R * 1000)) * 1000) * 1.05]} height={240} label="Current against time">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <path d={curvePath((x) => currentRC(V0, R * 1000, tau, x) * 1000, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                )}
              </Plot>
              <p className="text-xs text-muted">Current in mA: largest at the start and falling to zero.</p>
            </div>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>τ = RC = {R} kΩ × {C} µF = <strong className="text-ink">{fmt(tau, 4)} s</strong></p>
            <p>At t = {fmt(t, 3)} s ({fmt(t / tau, 3)} τ): V<sub>c</sub> = <strong className="text-ink">{fmt(Vc(t), 4)} V</strong> ({fmt((100 * Vc(t)) / V0, 3)}% of V₀)</p>
            <p>Current = {fmt(currentRC(V0, R * 1000, tau, t) * 1000, 4)} mA</p>
          </div>
        </Card>
      </Section>

      <Section title="Time to a given level, and where the energy goes">
        <Card>
          <Slider label="Target fraction of V₀" value={fr} min={0.5} max={0.999} step={0.001} onChange={setFr} width="w-52" format={(v) => `${(100 * v).toFixed(1)}%`} />
          <p className="mt-2 text-sm tabular-nums text-soft">Time to reach {(100 * fr).toFixed(1)}%: t = −τ ln(1 − f) = <strong className="text-ink">{fmt(timeToFraction(tau, fr), 4)} s</strong> = {fmt(timeToFraction(tau, fr) / tau, 3)} τ.</p>
          <p className="mt-3 text-sm text-soft">
            Charging from empty, the battery supplies energy QV₀ = CV₀² = {fmt(C * 1e-6 * V0 * V0, 4)} J. The capacitor stores only ½CV₀² = <strong className="text-ink">{fmt(Ecap, 4)} J</strong>. The other half, {fmt(heatInResistor(V0, R * 1000, tau, 50 * tau), 4)} J, is dissipated as heat in the resistor, <em>whatever the value of R</em>. (Prove it: ∫₀^∞ I²R dt = (V₀²/R)(τ/2) = ½CV₀².)
          </p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Saying the capacitor is “fully charged” at t = τ (it is at 63%). Forgetting that current is largest at t = 0, when the capacitor looks like a short circuit, and zero at the end, when it looks like an open circuit. Thinking a bigger R changes the final voltage (it only changes how long it takes). Mixing µF and F, or kΩ and Ω, when computing τ.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>R = 10 kΩ and C = 47 µF. What is the time constant (s)?</>} answer={0.47} tolerance={0.005} hint="τ = RC = 10 000 × 47×10⁻⁶." explain={<>τ = 0.47 s.</>} />
          <NumberQuestion number={2} prompt={<>A 9 V source charges a capacitor. What is the capacitor voltage after one time constant (V, one decimal)?</>} answer={5.7} tolerance={0.05} hint="V = V₀(1 − e⁻¹) = 0.632 V₀." explain={<>9 × 0.632 = 5.69 ≈ 5.7 V.</>} />
          <ChoiceQuestion number={3} prompt={<>Doubling R in a charging circuit (same C and V₀) will…</>} options={['Double the final voltage', 'Double the time constant, same final voltage', 'Halve the final voltage', 'Not change anything']} answer={1} hint="τ = RC; the final voltage is set by the battery." explain={<>τ doubles, so it charges more slowly, but still ends at V₀.</>} />
          <NumberQuestion number={4} prompt={<>A 1000 µF capacitor is charged to 10 V. How much energy does it store (J)?</>} answer={0.05} tolerance={0.001} hint="E = ½CV²." explain={<>½ × 0.001 × 100 = 0.05 J.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
