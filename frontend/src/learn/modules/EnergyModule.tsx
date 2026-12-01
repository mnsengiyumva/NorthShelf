import { useMemo, useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { energyAt, G, omega, period, springState, stopPoint, TRACKS, type Release } from '../engines/energy'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('energy-conservation')!

function Bars({ pe, ke, loss, total }: { pe: number; ke: number; loss: number; total: number }) {
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / total) * 100))}%`
  return (
    <div role="img" aria-label={`Energy split: potential ${fmt(pe, 4)} J, kinetic ${fmt(ke, 4)} J, lost to friction ${fmt(loss, 4)} J`}>
      <div className="flex h-8 w-full overflow-hidden rounded-md border border-line-strong">
        <div style={{ width: pct(pe) }} className="bg-brand" />
        <div style={{ width: pct(ke) }} className="bg-warn" />
        <div style={{ width: pct(loss) }} className="bg-muted" />
      </div>
      <p className="mt-1 text-xs text-muted">
        <span className="mr-3"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-brand" />Potential {fmt(pe, 4)} J</span>
        <span className="mr-3"><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-warn" />Kinetic {fmt(ke, 4)} J</span>
        <span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-sm bg-muted" />Lost to friction {fmt(loss, 4)} J</span>
      </p>
    </div>
  )
}

export default function EnergyModule() {
  const [trackId, setTrackId] = useState('coaster')
  const track = TRACKS.find((t) => t.id === trackId)!
  const [m, setM] = useState(2)
  const [xStart, setXStart] = useState(1)
  const [friction, setFriction] = useState(0)
  const [xNow, setXNow] = useState(8)
  const r: Release = { m, xStart: Math.min(xStart, track.x1 - 1), v0: 0, friction }
  const stop = useMemo(() => stopPoint(track, r), [track, m, xStart, friction]) // eslint-disable-line react-hooks/exhaustive-deps
  const x = Math.min(xNow, stop)
  const e = energyAt(track, r, x)
  const total = e.total || 1
  const ys = Array.from({ length: 101 }, (_, i) => track.h(track.x0 + ((track.x1 - track.x0) * i) / 100))
  const yMax = Math.max(...ys, 1) * 1.15
  const yMin = Math.min(0, ...ys)

  // spring
  const [sm, setSm] = useState(0.5)
  const [sk, setSk] = useState(20)
  const [sA, setSA] = useState(0.3)
  const [sT, setST] = useState(0.1)
  const spring = { m: sm, k: sk, A: sA }
  const P = period(spring)
  const ss = springState(spring, sT * P * 2)

  return (
    <ModuleShell meta={meta}>
      <Section title="Why energy?">
        <Prose>
          <p>
            Forces tell you what happens <em>moment by moment</em>. Energy lets you skip the middle and connect the start to the end. <strong>Kinetic energy</strong> is the energy of motion: <code>KE = ½mv²</code>. <strong>Gravitational potential energy</strong> is the energy stored by height: <code>PE = mgh</code>. Both are measured in joules (J).
          </p>
          <p>
            When only gravity does work (no friction, no push), the total <code>KE + PE</code> stays constant. This is <strong>conservation of mechanical energy</strong>. Energy is never created or destroyed; it only changes form. When friction is present, mechanical energy is converted into thermal energy: <code>KE + PE + (energy lost to friction) = constant</code>.
          </p>
          <p>
            The payoff: you can find the speed of a roller coaster anywhere on a bumpy track, <em>without knowing the shape of the track</em>. Only the heights matter.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: a block on a track">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Track">
          {TRACKS.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === trackId} onClick={() => setTrackId(t.id)} className={`${btnSecondary} ${t.id === trackId ? '!border-brand !bg-brand-soft' : ''}`}>
              {t.label}
            </button>
          ))}
        </div>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Mass (kg)" value={m} min={1} max={10} onChange={setM} />
            <Slider label="Release position (m)" value={xStart} min={track.x0} max={track.x1 - 1} step={0.5} onChange={setXStart} />
            <Slider label="Friction force (N)" value={friction} min={0} max={5} step={0.1} onChange={setFriction} format={(v) => v.toFixed(1)} />
            <Slider label="Block position (m)" value={x} min={r.xStart} max={Math.max(r.xStart + 0.01, stop)} step={0.05} onChange={setXNow} format={(v) => v.toFixed(2)} width="w-64" />
          </div>
        </Card>
        <Card className="mt-4">
          <Plot xDomain={[track.x0, track.x1]} yDomain={[yMin - 0.5, yMax]} height={260} label="Track height and the block's position">
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <>
                <path d={curvePath(track.h, x0, x1, y0, y1, sx, sy, 400)} fill="none" strokeWidth="3" className="stroke-ink" />
                <line x1={sx(x0)} x2={sx(x1)} y1={sy(track.h(r.xStart) + r.v0 ** 2 / (2 * G))} y2={sy(track.h(r.xStart))} strokeDasharray="5 4" className="stroke-muted" />
                <circle cx={sx(r.xStart)} cy={sy(track.h(r.xStart))} r="4" className="fill-muted" />
                <circle cx={sx(x)} cy={sy(e.height)} r="8" className="fill-warn stroke-surface" strokeWidth="2" />
              </>
            )}
          </Plot>
          <p className="mt-1 text-xs text-muted">The dashed line is the release height: without friction the block can never rise above it.</p>
          <div className="mt-3">
            <Bars pe={e.pe} ke={e.ke} loss={e.loss} total={total} />
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
            Height h = {fmt(e.height, 4)} m, speed v = <strong className="text-ink">{fmt(e.v, 4)} m/s</strong>. Total energy at the start = mgh₀ = {m} × {G} × {fmt(track.h(r.xStart), 4)} = {fmt(e.total, 4)} J.
            {friction === 0 && <> Check: PE + KE = {fmt(e.pe, 4)} + {fmt(e.ke, 4)} = {fmt(e.pe + e.ke, 4)} J.</>}
          </p>
          {stop < track.x1 && <p className="mt-1 text-sm text-soft">The block runs out of energy near x = {fmt(stop, 3)} m and cannot climb any further.</p>}
        </Card>
        <Card className="mt-4">
          <h3 className="mb-1 text-sm font-semibold text-ink">Energy along the track</h3>
          <Plot xDomain={[r.xStart, Math.max(r.xStart + 1, stop)]} yDomain={[0, e.total * 1.15]} height={220} label="Potential, kinetic and total energy along the track">
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <>
                <path d={curvePath((xx) => energyAt(track, r, xx).pe, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                <path d={curvePath((xx) => energyAt(track, r, xx).ke, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                <path d={curvePath((xx) => energyAt(track, r, xx).total - energyAt(track, r, xx).loss, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2" strokeDasharray="6 4" className="stroke-ink" />
                <line x1={sx(x)} x2={sx(x)} y1={sy(y0)} y2={sy(y1)} className="stroke-muted" strokeDasharray="3 3" />
              </>
            )}
          </Plot>
          <p className="mt-1 text-xs text-muted">Blue: potential. Amber: kinetic. Dashed black: PE + KE. It is flat without friction, and slopes down steadily when friction takes energy away. Every time blue goes up, amber goes down by exactly the same amount.</p>
        </Card>
      </Section>

      <Section title="Solving with energy">
        <Prose>
          <p>
            Pick two moments: <strong>start</strong> and <strong>end</strong>. Write: <code>KE₁ + PE₁ = KE₂ + PE₂</code> (add “− energy lost to friction” on the right if friction acts). For a block released from rest at height h₁ and arriving at height h₂:
          </p>
          <p className="text-ink">
            mgh₁ = mgh₂ + ½mv² → <strong>v = √(2g(h₁ − h₂))</strong>
          </p>
          <p>
            Notice that the mass cancels and the path does not matter, only the drop in height. A ball falling 5 m, a block sliding down a 5 m ramp and a roller coaster dropping 5 m all reach the same speed (without friction): <code>√(2 × 9.8 × 5) ≈ 9.9 m/s</code>.
          </p>
        </Prose>
        <div className="mt-4 space-y-3">
          <Note title="Energy or forces?" tone="example">
            <p>
              If a question asks for speeds or heights at two positions and does not care about time or acceleration, use energy: it is a one-line calculation. If it asks for acceleration, time or force, use Newton’s second law (or kinematics).
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>
              Forgetting that PE depends on the chosen zero level (only <em>differences</em> in PE matter). Using the path length instead of the vertical height in mgh. Applying conservation of mechanical energy when friction or a push is present without adding the work done. Writing KE = mv² (the ½ is easy to forget).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="A mass on a spring">
        <Prose>
          <p>
            A spring stores <strong>elastic potential energy</strong> <code>½kx²</code> when stretched or compressed by x (k is the spring constant in N/m). Pull a mass to x = A and let go: the spring converts that stored energy into motion and back again, forever if there is no friction. This back-and-forth is <strong>simple harmonic motion</strong>:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Position <code>x(t) = A cos(ωt)</code> with angular frequency <code>ω = √(k/m)</code>.
            </li>
            <li>
              Period <code>T = 2π√(m/k)</code>. A heavier mass or softer spring is slower. <em>The amplitude A does not change the period.</em>
            </li>
            <li>
              Total energy <code>E = ½kA²</code> is constant. At the ends all of it is potential; in the middle all of it is kinetic.
            </li>
          </ul>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Mass (kg)" value={sm} min={0.1} max={2} step={0.1} onChange={setSm} />
            <Slider label="Spring constant k (N/m)" value={sk} min={5} max={100} step={5} onChange={setSk} />
            <Slider label="Amplitude A (m)" value={sA} min={0.05} max={0.5} step={0.05} onChange={setSA} />
            <Slider label="Time (fraction of 2 cycles)" value={sT} min={0} max={1} step={0.005} onChange={setST} format={(v) => `${(v * 2 * P).toFixed(2)} s`} width="w-64" />
          </div>
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-2">
            <svg viewBox="0 0 320 80" className="w-full" role="img" aria-label="Mass on a spring">
              <line x1="20" x2="20" y1="10" y2="70" strokeWidth="4" className="stroke-ink" />
              {(() => {
                const sc = 110 / sA
                const cx = 170 + ss.x * (sc * 0.5)
                const pts = Array.from({ length: 13 }, (_, i) => `${20 + ((cx - 18 - 20) * i) / 12},${40 + (i % 2 ? -10 : 10) * (i === 0 || i === 12 ? 0 : 1)}`).join(' ')
                return (
                  <>
                    <polyline points={pts} fill="none" strokeWidth="2" className="stroke-muted" />
                    <rect x={cx - 18} y="22" width="36" height="36" className="fill-warn stroke-ink" strokeWidth="2" />
                    <line x1="170" x2="170" y1="62" y2="76" strokeDasharray="2 2" className="stroke-muted" />
                  </>
                )
              })()}
            </svg>
            <div>
              <Bars pe={ss.pe} ke={ss.ke} loss={0} total={ss.total} />
              <p className="mt-2 text-sm tabular-nums text-soft">
                T = 2π√({sm}/{sk}) = <strong className="text-ink">{fmt(P, 4)} s</strong>, ω = {fmt(omega(spring), 4)} rad/s, E = ½kA² = {fmt(ss.total, 4)} J. Now: x = {fmt(ss.x, 3)} m, v = {fmt(ss.v, 3)} m/s.
              </p>
            </div>
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 2 * P]} yDomain={[-sA * 1.2, sA * 1.2]} height={200} label="Position of the mass against time">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((t) => springState(spring, t).x, x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <circle cx={sx(sT * 2 * P)} cy={sy(ss.x)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
          </div>
        </Card>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A 2 kg ball is dropped from a height of 5 m. How fast is it going just before it lands (m/s, one decimal)? Use g = 9.8.</>}
            answer={9.9}
            tolerance={0.1}
            hint="mgh = ½mv². The mass cancels."
            explain={<>v = √(2gh) = √(2 × 9.8 × 5) = √98 ≈ 9.9 m/s. A 20 kg ball would land at the same speed.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>A block is released from rest at the top of a frictionless hill. At the bottom of the hill, compared with the top, its total mechanical energy is…</>}
            options={['Greater, because it is moving', 'Smaller, because it lost height', 'The same, with PE converted to KE', 'Zero']}
            answer={2}
            hint="No friction means no energy leaves the system."
            explain={<>Without friction, KE + PE is constant. The block loses potential energy and gains exactly the same amount of kinetic energy.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>A 0.5 kg mass on a spring with k = 50 N/m is pulled 0.2 m and released. What is its maximum speed (m/s)?</>}
            answer={2}
            hint="All the spring energy ½kA² becomes kinetic energy ½mv² at the centre."
            explain={<>½(50)(0.2)² = 1.0 J = ½(0.5)v², so v² = 4 and v = 2 m/s. (Equivalently v<sub>max</sub> = Aω = 0.2 × 10 = 2 m/s.)</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>If you pull the mass on a spring twice as far before releasing it, the period…</>}
            options={['Doubles', 'Halves', 'Stays the same', 'Becomes four times as long']}
            answer={2}
            hint="Look at T = 2π√(m/k). Does A appear?"
            explain={<>The period depends only on m and k. A bigger amplitude means a faster trip through a longer path, in exactly the same total time. (The maximum speed does double, and the energy quadruples.)</>}
          />
          <NumberQuestion
            number={5}
            prompt={<>A 1 kg block starts from rest at a height of 3 m and reaches the bottom at 6 m/s. How much energy was lost to friction (J, one decimal)? Use g = 9.8.</>}
            answer={11.4}
            tolerance={0.1}
            hint="Energy lost = starting PE − final KE."
            explain={<>Start: mgh = 1 × 9.8 × 3 = 29.4 J. End: ½mv² = ½ × 1 × 36 = 18 J. Lost to friction (thermal energy): 29.4 − 18 = 11.4 J.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
