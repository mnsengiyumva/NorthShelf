import { useMemo, useState } from 'react'
import { btnSecondary, fieldClass } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { distanceTravelled, equationFor, PRESETS, sample, solveSuvat, stateAt, totalTime, type Motion, type Suvat, type SuvatKey } from '../engines/kinematics'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('kinematics-graphs')!

function Graph({ data, keyName, label, unit, t, T, color }: { data: ReturnType<typeof sample>; keyName: 'x' | 'v' | 'a'; label: string; unit: string; t: number; T: number; color: string }) {
  const vals = data.map((d) => d[keyName])
  const lo = Math.min(0, ...vals)
  const hi = Math.max(0.5, ...vals)
  const pad = (hi - lo) * 0.12 || 1
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-ink">
        {label} ({unit})
      </p>
      <Plot xDomain={[0, T]} yDomain={[lo - pad, hi + pad]} height={200} label={`${label} against time`}>
        {({ sx, sy, y0, y1 }) => {
          const step = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${sx(d.t).toFixed(1)} ${sy(d[keyName]).toFixed(1)}`).join('')
          const near = data.reduce((best, d) => (Math.abs(d.t - t) < Math.abs(best.t - t) ? d : best), data[0])
          return (
            <>
              <path d={step} fill="none" strokeWidth="2.5" className={color} />
              <line x1={sx(t)} x2={sx(t)} y1={sy(y0)} y2={sy(y1)} strokeDasharray="4 4" className="stroke-warn" />
              <circle cx={sx(t)} cy={sy(near[keyName])} r="5" className="fill-warn stroke-surface" strokeWidth="2" />
            </>
          )
        }}
      </Plot>
    </div>
  )
}

export default function KinematicsModule() {
  const [presetId, setPresetId] = useState('car')
  const preset = PRESETS.find((p) => p.id === presetId)
  const [custom, setCustom] = useState<Motion>({ x0: 0, v0: 2, segments: [{ dur: 4, a: 1.5 }, { dur: 3, a: 0 }, { dur: 4, a: -2 }] })
  const motion = presetId === 'custom' ? custom : preset!.motion
  const T = totalTime(motion)
  const data = useMemo(() => sample(motion, 300), [motion])
  const [tNow, setTNow] = useState(3)
  const t = Math.min(tNow, T)
  const st = stateAt(motion, t)
  const disp = stateAt(motion, T).x - motion.x0
  const dist = useMemo(() => distanceTravelled(motion), [motion])

  // suvat solver
  const [vals, setVals] = useState<Record<SuvatKey, string>>({ s: '', u: '0', v: '', a: '2', t: '5' })
  const [use, setUse] = useState<Record<SuvatKey, boolean>>({ s: false, u: true, v: false, a: true, t: true })
  const keys = (Object.keys(use) as SuvatKey[]).filter((k) => use[k])
  const known: Partial<Suvat> = {}
  for (const k of keys) known[k] = Number(vals[k])
  const solutions = keys.length === 3 && keys.every((k) => vals[k].trim() !== '' && Number.isFinite(Number(vals[k]))) ? solveSuvat(known) : null
  const names: Record<SuvatKey, string> = { s: 'displacement s (m)', u: 'initial velocity u (m/s)', v: 'final velocity v (m/s)', a: 'acceleration a (m/s²)', t: 'time t (s)' }

  return (
    <ModuleShell meta={meta}>
      <Section title="Three graphs, one motion">
        <Prose>
          <p>
            Motion in a straight line can be described by three quantities that change with time: <strong>position x</strong> (where it is), <strong>velocity v</strong> (how fast and which way its position changes) and <strong>acceleration a</strong> (how fast its velocity changes). Every motion-graph question comes down to two relationships:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Slope → the next quantity.</strong> The slope of the x–t graph is v. The slope of the v–t graph is a.
            </li>
            <li>
              <strong>Area → the previous quantity.</strong> The area under the v–t graph is the displacement (change in x). The area under the a–t graph is the change in v.
            </li>
          </ul>
          <p>Choose a motion and drag the time slider. The dashed line and dot move on all three graphs together.</p>
        </Prose>
      </Section>

      <Section title="Experiment">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Motion">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" onClick={() => setPresetId(p.id)} aria-pressed={p.id === presetId} className={`${btnSecondary} ${p.id === presetId ? '!border-brand !bg-brand-soft' : ''}`}>
              {p.label}
            </button>
          ))}
          <button type="button" onClick={() => setPresetId('custom')} aria-pressed={presetId === 'custom'} className={`${btnSecondary} ${presetId === 'custom' ? '!border-brand !bg-brand-soft' : ''}`}>
            Build your own
          </button>
        </div>
        {presetId === 'custom' ? (
          <Card className="mb-4">
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              <Slider label="Starting velocity" value={custom.v0} min={-10} max={10} step={0.5} onChange={(v0) => setCustom({ ...custom, v0 })} />
              {custom.segments.map((g, i) => (
                <div key={i} className="flex flex-wrap gap-x-4">
                  <Slider label={`Part ${i + 1}: a`} value={g.a} min={-5} max={5} step={0.5} width="w-32" onChange={(a) => setCustom({ ...custom, segments: custom.segments.map((s, j) => (j === i ? { ...s, a } : s)) })} />
                  <Slider label={`Part ${i + 1}: seconds`} value={g.dur} min={1} max={8} step={1} width="w-28" onChange={(dur) => setCustom({ ...custom, segments: custom.segments.map((s, j) => (j === i ? { ...s, dur } : s)) })} />
                </div>
              ))}
            </div>
          </Card>
        ) : (
          <p className="mb-3 text-sm text-soft">{preset!.note}</p>
        )}
        <Card>
          <div className="grid gap-3 lg:grid-cols-3">
            <Graph data={data} keyName="x" label="Position" unit="m" t={t} T={T} color="stroke-brand" />
            <Graph data={data} keyName="v" label="Velocity" unit="m/s" t={t} T={T} color="stroke-warn" />
            <Graph data={data} keyName="a" label="Acceleration" unit="m/s²" t={t} T={T} color="stroke-ink" />
          </div>
          <div className="mt-3">
            <Slider label="Time t (s)" value={t} min={0} max={T} step={0.05} onChange={setTNow} format={(v) => v.toFixed(2)} width="w-full max-w-lg" />
          </div>
          <p className="mt-2 text-sm text-soft tabular-nums" aria-live="polite">
            At t = {fmt(t, 3)} s: position {fmt(st.x, 4)} m, velocity {fmt(st.v, 4)} m/s, acceleration {fmt(st.a, 3)} m/s².
          </p>
          <p className="mt-1 text-sm text-soft">
            Displacement over the whole trip: <strong className="text-ink">{fmt(disp, 4)} m</strong>. Total distance travelled: <strong className="text-ink">{fmt(dist, 4)} m</strong>.
          </p>
        </Card>
      </Section>

      <Section title="Reading the graphs">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Slope of x–t is velocity">
            <p>
              A steeper position graph means a faster object. A flat x–t graph means it is not moving. A downward-sloping x–t graph means negative velocity (moving back toward the origin). A curved x–t graph means velocity is changing, so acceleration is not zero.
            </p>
          </Note>
          <Note title="Slope of v–t is acceleration">
            <p>
              A straight sloping v–t line is constant acceleration. A flat v–t line is constant velocity: a = 0. Be careful with signs: an object with <em>negative velocity and negative acceleration</em> is speeding up (in the negative direction).
            </p>
          </Note>
          <Note title="Area under v–t is displacement">
            <p>
              Area above the time axis counts as positive displacement, area below it as negative. So <strong>displacement</strong> adds signed areas, while <strong>distance</strong> adds the absolute areas. They differ whenever the object turns around: try “Runner turns around”.
            </p>
          </Note>
          <Note title="At the top of a throw, a is still −9.8" tone="warn">
            <p>
              For the thrown ball, velocity is zero for an instant at the top, but acceleration is a constant −9.8 m/s² the whole time. Zero velocity does not mean zero acceleration. The velocity is changing from positive to negative <em>because</em> a is not zero.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Choosing the right equation: “suvat”">
        <Prose>
          <p>
            For constant acceleration there are five variables: displacement <strong>s</strong>, initial velocity <strong>u</strong>, final velocity <strong>v</strong>, acceleration <strong>a</strong> and time <strong>t</strong>. If you know any three, you can find the other two. The skill is choosing the equation that contains your three knowns and the unknown you want:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><code>v = u + at</code> (no s)</li>
            <li><code>s = ut + ½at²</code> (no v)</li>
            <li><code>v² = u² + 2as</code> (no t)</li>
            <li><code>s = ½(u + v)t</code> (no a)</li>
            <li><code>s = vt − ½at²</code> (no u)</li>
          </ul>
        </Prose>
        <Card className="mt-3">
          <p className="text-sm text-soft">Tick exactly three quantities you know and enter their values:</p>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(names) as SuvatKey[]).map((k) => (
              <div key={k} className="flex items-end gap-2">
                <input type="checkbox" checked={use[k]} onChange={(e) => setUse({ ...use, [k]: e.target.checked })} aria-label={`I know ${names[k]}`} className="mb-3 accent-[var(--brand)]" />
                <label className="block flex-1 text-sm text-soft">
                  {names[k]}
                  <input inputMode="decimal" className={fieldClass} value={vals[k]} disabled={!use[k]} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} />
                </label>
              </div>
            ))}
          </div>
          <div className="mt-3 text-sm" aria-live="polite">
            {keys.length !== 3 ? (
              <p className="text-warn">Tick exactly three (you have ticked {keys.length}).</p>
            ) : !solutions ? (
              <p className="text-soft">Enter a number for each ticked quantity.</p>
            ) : solutions.length === 0 ? (
              <p className="text-warn">No real motion fits these numbers. (For example, the object never reaches that displacement.)</p>
            ) : (
              <>
                <p className="text-soft">Equation used: <code>{equationFor(keys)}</code></p>
                {solutions.map((sol, i) => (
                  <p key={i} className="mt-1 tabular-nums text-ink">
                    {solutions.length > 1 && <span className="mr-2 text-muted">Answer {i + 1}:</span>}s = {fmt(sol.s, 5)} m, u = {fmt(sol.u, 5)} m/s, v = {fmt(sol.v, 5)} m/s, a = {fmt(sol.a, 5)} m/s², t = {fmt(sol.t, 5)} s
                  </p>
                ))}
                {solutions.length > 1 && <p className="mt-1 text-xs text-muted">Two answers: for example a ball passes the same height once on the way up and again on the way down.</p>}
              </>
            )}
          </div>
        </Card>
        <div className="mt-4 space-y-3">
          <Note title="Only for constant acceleration" tone="warn">
            <p>These five equations are valid only while the acceleration is constant. If acceleration changes (like the car’s three phases above), apply the equations separately to each phase and carry the final velocity of one phase into the next as the initial velocity.</p>
          </Note>
          <Note title="Worked example" tone="example">
            <p>
              A car at 12 m/s brakes at −3 m/s². How far does it travel before stopping? Known: u = 12, v = 0, a = −3. No time given, so use <code>v² = u² + 2as</code>: 0 = 144 + 2(−3)s, so s = 24 m.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>A position–time graph is a horizontal line. What is the object doing?</>}
            options={['Moving at constant speed', 'Accelerating', 'At rest', 'Moving backwards']}
            answer={2}
            hint="Slope of x–t is velocity. What is the slope of a horizontal line?"
            explain={<>A horizontal x–t line has slope 0, so velocity is 0: the object is at rest at that position.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A velocity–time graph is a straight line from 0 m/s at t = 0 to 20 m/s at t = 5 s. What is the acceleration (m/s²)?</>}
            answer={4}
            hint="Acceleration is the slope of the v–t graph."
            explain={<>a = Δv/Δt = (20 − 0)/5 = 4 m/s².</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>For the same graph (0 to 20 m/s over 5 s), how far does the object travel (m)?</>}
            answer={50}
            hint="Displacement is the area under the v–t graph: a triangle."
            explain={<>Area of the triangle = ½ × base × height = ½ × 5 × 20 = 50 m. Check with s = ½(u + v)t = ½(0 + 20)(5) = 50 ✓.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>A stone is dropped from rest (u = 0, a = 9.8 m/s² downward). How fast is it going after falling 20 m (m/s, one decimal)?</>}
            answer={19.8}
            tolerance={0.1}
            hint="You know u, a and s, and want v with no time: v² = u² + 2as."
            explain={<>v² = 0 + 2(9.8)(20) = 392, so v ≈ 19.8 m/s.</>}
          />
          <ChoiceQuestion
            number={5}
            prompt={<>A ball is thrown straight up. At the very top of its path, which statement is true?</>}
            options={['v = 0 and a = 0', 'v = 0 and a = −9.8 m/s²', 'v = 9.8 m/s and a = 0', 'v is maximum']}
            answer={1}
            hint="Gravity does not switch off at the top."
            explain={<>Velocity changes sign from positive to negative at the top, so it is momentarily 0. Gravity still acts, so a = −9.8 m/s² throughout the flight.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
