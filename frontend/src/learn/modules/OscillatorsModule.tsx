import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { dampedOmega, decayTime, period, position, qFactor, regime } from '../engines/oscillators'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('oscillators')!

export default function OscillatorsModule() {
  const [w0, setW0] = useState(3)
  const [zeta, setZeta] = useState(0.15)
  const [x0, setX0] = useState(1)
  const [v0, setV0] = useState(0)
  const rg = regime(zeta)
  const T = 12
  return (
    <ModuleShell meta={meta}>
      <Section title="The equation behind every vibration">
        <Prose>
          <p>
            A mass m on a spring of stiffness k, with a damper of coefficient c (friction, air or a shock absorber), obeys Newton’s second law mx″ = −kx − cx′. Dividing by m and defining the <strong>natural frequency ω₀ = √(k/m)</strong> and the <strong>damping ratio ζ = c/(2√(km))</strong> gives the canonical form:
          </p>
          <p className="text-ink">x″ + 2ζω₀x′ + ω₀²x = 0</p>
          <p>
            This is a linear constant-coefficient ODE. Try x = e<sup>rt</sup>: the characteristic equation r² + 2ζω₀r + ω₀² = 0 has roots r = −ζω₀ ± ω₀√(ζ² − 1). Everything depends on the sign of ζ² − 1:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>ζ &lt; 1, underdamped:</strong> complex roots, so x = e<sup>−ζω₀t</sup>(A cos ω<sub>d</sub>t + B sin ω<sub>d</sub>t) with ω<sub>d</sub> = ω₀√(1 − ζ²). It rings, with an exponentially decaying envelope.</li>
            <li><strong>ζ = 1, critically damped:</strong> repeated root, x = e<sup>−ω₀t</sup>(A + Bt). The fastest return to rest without overshoot.</li>
            <li><strong>ζ &gt; 1, overdamped:</strong> two real negative roots, a sum of two decaying exponentials. It creeps back slowly.</li>
            <li><strong>ζ = 0, undamped:</strong> simple harmonic motion x = A cos(ω₀t + φ) forever.</li>
          </ul>
        </Prose>
      </Section>

      <Section title="Experiment: tune the damper">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Natural frequency ω₀ (rad/s)" value={w0} min={1} max={8} step={0.5} onChange={setW0} width="w-44" />
            <Slider label="Damping ratio ζ" value={zeta} min={0} max={3} step={0.05} onChange={setZeta} width="w-44" format={(v) => v.toFixed(2)} />
            <Slider label="Initial displacement x₀" value={x0} min={-2} max={2} step={0.25} onChange={setX0} width="w-40" />
            <Slider label="Initial velocity v₀" value={v0} min={-4} max={4} step={0.5} onChange={setV0} width="w-40" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, T]} yDomain={[-2.5, 2.5]} height={280} label="Displacement against time">
              {({ sx, sy, x0: a, x1: b, y0, y1 }) => (
                <>
                  <line x1={sx(a)} x2={sx(b)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                  {zeta > 0 && zeta < 1 && [1, -1].map((s) => <path key={s} d={curvePath((t) => s * Math.exp(-zeta * w0 * t) * Math.hypot(x0, (v0 + zeta * w0 * x0) / dampedOmega(w0, zeta)), a, b, y0, y1, sx, sy, 200)} fill="none" strokeWidth="1.3" strokeDasharray="4 4" className="stroke-warn" />)}
                  <path d={curvePath((t) => position(w0, zeta, x0, v0, t), a, b, y0, y1, sx, sy, 800)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Orange dashed: the decaying envelope ±Ae<sup>−ζω₀t</sup> for the underdamped case.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Regime: <strong className="text-ink">{rg}</strong></p>
            {rg === 'underdamped' && (
              <>
                <p>ω<sub>d</sub> = ω₀√(1 − ζ²) = <strong className="text-ink">{fmt(dampedOmega(w0, zeta), 4)}</strong> rad/s; period {fmt(period(w0, zeta), 4)} s</p>
                <p>Envelope decays by 1/e in 1/(ζω₀) = <strong className="text-ink">{fmt(decayTime(w0, zeta), 3)} s</strong></p>
                <p>Quality factor Q = 1/(2ζ) = <strong className="text-ink">{fmt(qFactor(zeta), 3)}</strong> (about Q/π swings to decay by a factor e)</p>
              </>
            )}
            {rg === 'undamped' && <p>Period T = 2π/ω₀ = {fmt((2 * Math.PI) / w0, 4)} s, energy is constant.</p>}
            {(rg === 'critically damped' || rg === 'overdamped') && <p>No oscillation: x never changes sign more than once. Try ζ = 1 and then 3: critical damping returns faster.</p>}
          </div>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="Engineering: why dampers are critical">
            <p>Car suspensions and door closers are designed near critical damping (ζ ≈ 0.7–1): they settle quickly without bouncing. Seismometers, galvanometer needles and building tuned-mass dampers use the same idea. A high-Q system (tiny ζ) rings for a long time, which is exactly what you want in a clock or a guitar string.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Using ω₀ instead of ω<sub>d</sub> for the damped frequency (they differ unless ζ is small). Thinking the overdamped system returns fastest (critical damping does). Forgetting both initial conditions (x₀ and v₀) are needed to fix the two constants. Mixing the damping ratio ζ with the damping coefficient c.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A 2 kg mass on a spring with k = 50 N/m. What is the natural period T = 2π/ω₀ (s, two decimals)?</>} answer={1.26} tolerance={0.02} hint="ω₀ = √(k/m) = √25 = 5 rad/s." explain={<>T = 2π/5 = 1.257 s.</>} />
          <NumberQuestion number={2} prompt={<>m = 2 kg, k = 50 N/m, c = 20 N·s/m. What is the damping ratio ζ?</>} answer={1} hint="ζ = c/(2√(km)) = 20/(2 × 10)." explain={<>√(km) = √100 = 10, so ζ = 20/20 = 1: critically damped.</>} />
          <ChoiceQuestion number={3} prompt={<>Which damping returns a displaced door to closed quickest without swinging past?</>} options={['Underdamped, ζ = 0.1', 'Critically damped, ζ = 1', 'Heavily overdamped, ζ = 5', 'No damping']} answer={1} hint="Fastest approach with no overshoot." explain={<>Critical damping is the boundary: any less overshoots, any more is slower.</>} />
          <NumberQuestion number={4} prompt={<>ω₀ = 10 rad/s and ζ = 0.6. What is the damped frequency ω_d (rad/s)?</>} answer={8} hint="ω_d = ω₀√(1 − ζ²)." explain={<>10 × √(1 − 0.36) = 10 × 0.8 = 8 rad/s.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
