import { useMemo, useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { G, terminalQuadratic, timeToFraction, vLinear, vQuadratic, xQuadratic } from '../engines/drag'
import { rk4 } from '../engines/ode'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('drag-motion')!

const BODIES = [
  { label: 'Skydiver (belly down)', m: 80, k: 0.25 },
  { label: 'Skydiver (head down)', m: 80, k: 0.09 },
  { label: 'Raindrop (2 mm)', m: 0.000004, k: 0.0000002 },
  { label: 'Baseball', m: 0.145, k: 0.0006 },
]

export default function DragModule() {
  const [bi, setBi] = useState(0)
  const [m, setM] = useState(BODIES[0].m)
  const [k, setK] = useState(BODIES[0].k)
  const [T, setT] = useState(20)
  const vt = terminalQuadratic(m, k)
  const sim = useMemo(() => rk4((_t, y) => [y[1], G - (k / m) * y[1] * y[1]], [0, 0], 0, T, 800), [m, k, T])
  const t90 = timeToFraction(vt, 0.9)
  const pick = (i: number) => { setBi(i); setM(BODIES[i].m); setK(BODIES[i].k) }

  return (
    <ModuleShell meta={meta}>
      <Section title="Free fall is a lie, and calculus tells us how big a lie">
        <Prose>
          <p>
            Introductory physics says every object falls with a = g, so v = gt grows forever. That cannot be true for a skydiver or a raindrop. Air pushes back, and the push grows with speed. At high Reynolds numbers (anything the size of a person or a ball moving fast) the drag force is well modelled as quadratic, <strong>F<sub>d</sub> = kv²</strong>, where k = ½ρC<sub>d</sub>A depends on air density, drag coefficient and frontal area.
          </p>
          <p>Newton’s second law for a body falling from rest, taking down as positive, is a differential equation:</p>
          <p className="text-ink">m dv/dt = mg − kv²</p>
          <p>
            Dividing by m gives dv/dt = g(1 − v²/v<sub>t</sub>²) with <strong>v<sub>t</sub> = √(mg/k)</strong>, the terminal speed where drag exactly balances weight and the acceleration is zero. The equation is separable: ∫ dv/(1 − v²/v<sub>t</sub>²) = ∫ g dt. The left integral is v<sub>t</sub> artanh(v/v<sub>t</sub>), so
          </p>
          <p className="text-ink">v(t) = v<sub>t</sub> tanh(gt / v<sub>t</sub>) and, integrating again, x(t) = (v<sub>t</sub>²/g) ln cosh(gt / v<sub>t</sub>)</p>
          <p>
            For small t, tanh(u) ≈ u, so v ≈ gt (free fall, as expected). For large t, tanh → 1 and v → v<sub>t</sub>. The same equation with the force linear in v (small, slow objects in viscous fluids) gives an exponential approach v = v<sub>t</sub>(1 − e<sup>−gt/v<sub>t</sub></sup>) instead.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: how fast do things fall in air?">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Object">
          {BODIES.map((b, i) => <button key={b.label} type="button" aria-pressed={i === bi} className={`${btnSecondary} ${i === bi ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => pick(i)}>{b.label}</button>)}
        </div>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Mass m (kg)" value={m} min={0.000001} max={100} step={0.000001} onChange={setM} width="w-44" format={(v) => v.toPrecision(3)} />
            <Slider label="Drag constant k (kg/m)" value={k} min={0.0000001} max={0.5} step={0.0000001} onChange={setK} width="w-44" format={(v) => v.toPrecision(3)} />
            <Slider label="Time shown (s)" value={T} min={2} max={40} onChange={setT} width="w-36" />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Speed against time</p>
              <Plot xDomain={[0, T]} yDomain={[0, Math.max(5, Math.min(vt * 1.15, G * T * 1.05))]} height={250} label="Speed against time with and without drag">
                {({ sx, sy, x0, x1 }) => (
                  <>
                    <line x1={sx(x0)} x2={sx(x1)} y1={sy(vt)} y2={sy(vt)} strokeDasharray="5 4" className="stroke-ok" />
                    <path d={`M${sx(0)} ${sy(0)}L${sx(T)} ${sy(G * T)}`} fill="none" strokeWidth="1.5" strokeDasharray="4 4" className="stroke-muted" />
                    <path d={sim.t.map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(sim.y[i][1]).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <path d={sim.t.map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(vQuadratic(vt, t)).toFixed(1)}`).join('')} fill="none" strokeWidth="1.2" strokeDasharray="2 3" className="stroke-warn" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">Blue: numerical solution. Orange dotted: the closed form tanh (they overlap). Grey dashed: free fall v = gt. Green: terminal speed.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Distance fallen</p>
              <Plot xDomain={[0, T]} yDomain={[0, Math.max(10, 0.5 * G * T * T)]} height={250} label="Distance fallen against time">
                {({ sx, sy }) => (
                  <>
                    <path d={sim.t.map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(0.5 * G * t * t).toFixed(1)}`).join('')} fill="none" strokeWidth="1.5" strokeDasharray="4 4" className="stroke-muted" />
                    <path d={sim.t.map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(sim.y[i][0]).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">With drag the curve becomes a straight line (constant speed) while free fall keeps curving upward.</p>
            </div>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>v<sub>t</sub> = √(mg/k) = √({m.toPrecision(3)} × 9.81 / {k.toPrecision(3)}) = <strong className="text-ink">{fmt(vt, 4)} m/s</strong> ({fmt(vt * 3.6, 4)} km/h)</p>
            <p>Time to reach 90% of v<sub>t</sub>: (v<sub>t</sub>/g) artanh(0.9) = <strong className="text-ink">{fmt(t90, 3)} s</strong></p>
            <p>At t = {T} s: v = {fmt(sim.y.at(-1)![1], 4)} m/s, fallen {fmt(sim.y.at(-1)![0], 5)} m (closed form {fmt(xQuadratic(vt, T), 5)} m)</p>
            <p>Free fall would give v = {fmt(G * T, 4)} m/s and {fmt(0.5 * G * T * T, 5)} m</p>
          </div>
        </Card>
      </Section>

      <Section title="Reading the equation">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Why terminal speed does not depend on how you got there">
            <p>Setting dv/dt = 0 gives mg = kv². Heavier objects (larger m) or smaller cross-section (smaller k) fall faster: that is why a head-down skydiver (small A) reaches about 90 m/s and a belly-down one about 55 m/s, and a raindrop only about 6–9 m/s. A parachute increases k by a factor of 100.</p>
          </Note>
          <Note title="Linear versus quadratic drag">
            <p>For a tiny object in a viscous fluid (a dust grain, a bead in oil) Stokes drag F = bv applies and v = (mg/b)(1 − e<sup>−bt/m</sup>), with time constant m/b. Check the type of drag with the Reynolds number: low Re gives linear, high Re gives quadratic. At t = 0, linear drag at terminal speed v<sub>t</sub> = {fmt(vLinear(vt, 0.0), 2)} m/s is zero and the initial acceleration is g in both models.</p>
          </Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Forgetting that the net force is mg − kv² (not mg + kv²: drag opposes motion). Using v = gt with drag. Treating terminal speed as reached at a finite time (tanh only approaches 1; people use “90% or 99% of v<sub>t</sub>”). Applying quadratic drag to slow viscous flow.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A 70 kg skydiver has k = 0.20 kg/m. What is the terminal speed (m/s, nearest whole number)?</>} answer={59} tolerance={1} hint="v_t = √(mg/k) = √(70 × 9.81 / 0.20)." explain={<>√(3433.5) ≈ 58.6 m/s ≈ 59 m/s (211 km/h).</>} />
          <ChoiceQuestion number={2} prompt={<>If the drag constant k is quadrupled (a parachute), the terminal speed…</>} options={['Is halved', 'Is quartered', 'Is doubled', 'Does not change']} answer={0} hint="v_t ∝ 1/√k." explain={<>v<sub>t</sub> = √(mg/k), so multiplying k by 4 divides v<sub>t</sub> by 2.</>} />
          <ChoiceQuestion number={3} prompt={<>At terminal speed the acceleration of the falling body is…</>} options={['g', 'Zero', 'Negative', 'Greater than g']} answer={1} hint="Net force is zero." explain={<>Drag equals weight, so the net force is zero and the body falls at constant speed.</>} />
          <ChoiceQuestion number={4} prompt={<>For small t the solution v = v_t tanh(gt/v_t) behaves like…</>} options={['v = v_t', 'v = gt', 'v = gt²', 'v = 0']} answer={1} hint="tanh(u) ≈ u for small u." explain={<>tanh(u) ≈ u, so v ≈ v<sub>t</sub> · gt/v<sub>t</sub> = gt: drag is negligible at first.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
