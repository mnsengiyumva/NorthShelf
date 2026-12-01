import { useMemo, useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { bestAngle, comps, flightTime, impactSpeed, maxHeight, path, position, range, timeToApex } from '../engines/projectile'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('projectile-motion')!
const WORLDS = [
  { id: 'earth', label: 'Earth', g: 9.8 },
  { id: 'moon', label: 'Moon', g: 1.62 },
  { id: 'mars', label: 'Mars', g: 3.71 },
]

export default function ProjectileModule() {
  const [v, setV] = useState(20)
  const [angle, setAngle] = useState(40)
  const [h0, setH0] = useState(0)
  const [world, setWorld] = useState('earth')
  const [showComp, setShowComp] = useState(false)
  const [tFrac, setTFrac] = useState(0.35)
  const g = WORLDS.find((w) => w.id === world)!.g
  const L = { v, angle, h0, g }
  const T = flightTime(L)
  const t = tFrac * T
  const p = position(L, t)
  const pts = useMemo(() => path(L, 160), [v, angle, h0, g]) // eslint-disable-line react-hooks/exhaustive-deps
  const comp = { v, angle: 90 - angle, h0, g }
  const ptsC = useMemo(() => path(comp, 160), [v, angle, h0, g]) // eslint-disable-line react-hooks/exhaustive-deps
  const { vx, vy } = comps(L)
  const best = useMemo(() => bestAngle(v, h0, g), [v, h0, g])
  const R = range(L)
  const H = maxHeight(L)
  const xMax = Math.max(R, showComp ? range(comp) : 0, 10) * 1.1
  const yMax = Math.max(H, showComp ? maxHeight(comp) : 0, 5) * 1.15
  const dots = Array.from({ length: 11 }, (_, i) => position(L, (T * i) / 10))

  return (
    <ModuleShell meta={meta}>
      <Section title="The key idea: two independent motions">
        <Prose>
          <p>
            A projectile is anything launched and then moved only by gravity. Its motion looks like a curve, but it is really <strong>two simple motions at once</strong>:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Horizontally</strong>, nothing pushes it sideways, so the horizontal velocity <code>vₓ</code> stays <strong>constant</strong>. Distance = vₓ × t.
            </li>
            <li>
              <strong>Vertically</strong>, gravity gives a constant downward acceleration <code>g</code>, so the vertical velocity <code>vᵧ</code> changes steadily, exactly like a ball thrown straight up.
            </li>
          </ul>
          <p>
            The two motions share only the clock. Time <em>t</em> is the link. This is why a ball dropped and a ball fired horizontally from the same height land at the same moment.
          </p>
          <p>
            Start by splitting the launch velocity: <code>vₓ = v cos θ</code> and <code>vᵧ = v sin θ</code>.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Launch speed (m/s)" value={v} min={5} max={40} onChange={setV} />
            <Slider label="Angle (°)" value={angle} min={0} max={90} onChange={setAngle} />
            <Slider label="Launch height (m)" value={h0} min={0} max={30} onChange={setH0} />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="World">
            {WORLDS.map((w) => (
              <button key={w.id} type="button" aria-pressed={world === w.id} onClick={() => setWorld(w.id)} className={`${btnSecondary} ${world === w.id ? '!border-brand !bg-brand-soft' : ''}`}>
                {w.label} (g = {w.g})
              </button>
            ))}
            <label className="ml-2 flex items-center gap-2 text-sm text-soft">
              <input type="checkbox" checked={showComp} onChange={(e) => setShowComp(e.target.checked)} className="accent-[var(--brand)]" />
              Show the complementary angle ({90 - angle}°)
            </label>
          </div>
        </Card>
        <Card className="mt-4">
          <Plot xDomain={[0, xMax]} yDomain={[0, yMax]} height={340} label={`Trajectory of a projectile launched at ${angle} degrees`}>
            {({ sx, sy }) => {
              const d = pts.map((q, i) => `${i ? 'L' : 'M'}${sx(q.x).toFixed(1)} ${sy(q.y).toFixed(1)}`).join('')
              const dc = ptsC.map((q, i) => `${i ? 'L' : 'M'}${sx(q.x).toFixed(1)} ${sy(q.y).toFixed(1)}`).join('')
              const sc = Math.min(xMax, yMax) * 0.012
              return (
                <>
                  {showComp && <path d={dc} fill="none" strokeWidth="2" strokeDasharray="6 5" className="stroke-warn" />}
                  <path d={d} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  {dots.map((q, i) => (
                    <circle key={i} cx={sx(q.x)} cy={sy(Math.max(0, q.y))} r="2.8" className="fill-muted" />
                  ))}
                  <circle cx={sx(p.x)} cy={sy(Math.max(0, p.y))} r="6" className="fill-brand stroke-surface" strokeWidth="2" />
                  {/* velocity components at the marker */}
                  <line x1={sx(p.x)} y1={sy(p.y)} x2={sx(p.x + vx * sc)} y2={sy(p.y)} strokeWidth="2.5" className="stroke-ink" />
                  <line x1={sx(p.x)} y1={sy(p.y)} x2={sx(p.x)} y2={sy(p.y + p.vy * sc)} strokeWidth="2.5" className="stroke-warn" />
                  <line x1={sx(p.x)} y1={sy(p.y)} x2={sx(p.x + vx * sc)} y2={sy(p.y + p.vy * sc)} strokeWidth="1.5" strokeDasharray="3 3" className="stroke-brand" />
                </>
              )
            }}
          </Plot>
          <p className="mt-2 text-xs text-muted">Grey dots are equally spaced in time. Black arrow: horizontal velocity (never changes). Amber arrow: vertical velocity (changes steadily). Dashed: the actual velocity.</p>
          <div className="mt-2">
            <Slider label="Time" value={t} min={0} max={T} step={T / 200} onChange={(x) => setTFrac(x / T)} format={(x) => `${x.toFixed(2)} s`} width="w-full max-w-lg" />
          </div>
        </Card>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-sm font-semibold text-ink">Launch</h3>
            <p className="mt-1 text-sm tabular-nums text-soft">
              vₓ = {v} cos {angle}° = <strong className="text-ink">{fmt(vx, 4)}</strong> m/s<br />
              vᵧ = {v} sin {angle}° = <strong className="text-ink">{fmt(vy, 4)}</strong> m/s
            </p>
            <h3 className="mt-3 text-sm font-semibold text-ink">At t = {fmt(t, 3)} s</h3>
            <p className="mt-1 text-sm tabular-nums text-soft">
              x = vₓt = {fmt(p.x, 4)} m<br />
              y = h₀ + vᵧt − ½gt² = {fmt(p.y, 4)} m<br />
              vᵧ(t) = vᵧ − gt = {fmt(p.vy, 4)} m/s
            </p>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold text-ink">Results</h3>
            <p className="mt-1 text-sm tabular-nums text-soft">
              Time to the top: {fmt(timeToApex(L), 4)} s (where vᵧ = 0)<br />
              Greatest height: <strong className="text-ink">{fmt(H, 4)} m</strong><br />
              Time of flight: <strong className="text-ink">{fmt(T, 4)} s</strong><br />
              Range: <strong className="text-ink">{fmt(R, 4)} m</strong><br />
              Impact speed: {fmt(impactSpeed(L), 4)} m/s
            </p>
            <p className="mt-3 text-sm text-soft">
              The angle that gives the greatest range for this speed and height is <strong className="text-ink">{best}°</strong>.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="How to solve a projectile problem">
        <Prose>
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              <strong>Split the launch velocity</strong> into vₓ = v cos θ and vᵧ = v sin θ.
            </li>
            <li>
              <strong>Use the vertical motion to find the time.</strong> From <code>y = h₀ + vᵧt − ½gt²</code>, set y to the landing height (0 for the ground) and solve the quadratic for t. Take the positive root. On level ground this is <code>t = 2vᵧ/g</code>.
            </li>
            <li>
              <strong>Use the time in the horizontal motion.</strong> Range = vₓ × t.
            </li>
            <li>
              For the greatest height, use the fact that vᵧ = 0 at the top: <code>t = vᵧ/g</code>, <code>H = h₀ + vᵧ²/(2g)</code>.
            </li>
          </ol>
        </Prose>
        <div className="mt-4 space-y-3">
          <Note title="On level ground: why 45° is best, and why angles pair up">
            <p>
              For a launch and landing at the same height, <code>range = v² sin(2θ) / g</code>. The value sin(2θ) is largest when 2θ = 90°, so θ = 45°. And sin(2θ) = sin(180° − 2θ), so θ and 90° − θ give the same range (tick the box above to see this: 30° and 60° land together). Launch from a height, though, and the best angle drops below 45°: try h₀ = 20 m.
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>
              Using the speed instead of the components. Saying vₓ changes (it does not, without air resistance). Setting vᵧ = 0 for the whole flight instead of only at the top. Forgetting that the quadratic in t has a negative root you must reject. Real projectiles feel air resistance, so this model overestimates range, especially for light, fast objects.
            </p>
          </Note>
          <Note title="Worked example" tone="example">
            <p>
              A ball is kicked at 20 m/s at 30° from level ground. vₓ = 17.32 m/s and vᵧ = 10 m/s. Time up = 10/9.8 = 1.02 s, so flight time ≈ 2.04 s and range ≈ 17.32 × 2.04 ≈ 35.4 m. Greatest height = 10²/(2 × 9.8) ≈ 5.1 m.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>At the highest point of a projectile’s path (no air resistance), which is true?</>}
            options={['vₓ = 0 and vᵧ = 0', 'vₓ is unchanged and vᵧ = 0', 'vₓ = 0 and vᵧ is maximum', 'Both are at their maximum']}
            answer={1}
            hint="Horizontal velocity never changes. Vertical velocity reverses direction at the top."
            explain={<>Nothing acts horizontally, so vₓ stays at its launch value. Vertical velocity goes from upward to downward, passing through 0 at the top.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A ball is launched from level ground at 20 m/s and 30°. What is its range in metres (one decimal place)? Use g = 9.8.</>}
            answer={35.3}
            tolerance={0.3}
            hint="Range = v² sin(2θ)/g on level ground."
            explain={<>20² × sin 60° / 9.8 = 400 × 0.866 / 9.8 ≈ 35.3 m. (Using the step-by-step method with rounded intermediate values gives about 35.4.)</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Two balls are launched from level ground with the same speed, one at 25° and one at 65°. Compared with each other, their ranges are…</>}
            options={['The 25° ball goes further', 'The 65° ball goes further', 'Equal', 'It depends on the mass']}
            answer={2}
            hint="25° and 65° add up to 90°."
            explain={<>On level ground, complementary angles give the same range because sin(2θ) = sin(180° − 2θ). The 65° ball is in the air longer and goes higher, but lands in the same place.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>A stone is thrown horizontally at 8 m/s from a 20 m cliff. How long does it take to hit the ground (seconds, one decimal)? Use g = 9.8.</>}
            answer={2}
            tolerance={0.05}
            hint="Horizontal launch means vᵧ = 0 at the start. Use 20 = ½ g t²."
            explain={<>t = √(2 × 20 / 9.8) = √4.08 ≈ 2.0 s. The horizontal speed does not affect the fall time; it only decides how far from the cliff the stone lands (8 × 2.02 ≈ 16 m).</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
