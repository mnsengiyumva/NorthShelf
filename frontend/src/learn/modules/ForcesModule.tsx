import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { analyse, criticalAngle, G, groundVectors, type Incline } from '../engines/forces'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('forces-incline')!

function Arrow({ x, y, dx, dy, cls, label, dashed = false }: { x: number; y: number; dx: number; dy: number; cls: string; label?: string; dashed?: boolean }) {
  const len = Math.hypot(dx, dy)
  if (len < 3) return null
  const ux = dx / len
  const uy = dy / len
  const hx = x + dx
  const hy = y + dy
  return (
    <g>
      <line x1={x} y1={y} x2={hx} y2={hy} strokeWidth="2.5" strokeDasharray={dashed ? '4 3' : undefined} className={cls} />
      <polygon points={`${hx},${hy} ${hx - 9 * ux + 4.5 * uy},${hy - 9 * uy - 4.5 * ux} ${hx - 9 * ux - 4.5 * uy},${hy - 9 * uy + 4.5 * ux}`} className={cls.replace('stroke-', 'fill-')} />
      {label && (
        <text x={hx + ux * 10 + 3} y={hy + uy * 10 + 4} fontSize="11" className="fill-ink">
          {label}
        </text>
      )}
    </g>
  )
}

export default function ForcesModule() {
  const [p, setP] = useState<Incline>({ m: 5, angle: 30, muS: 0.5, muK: 0.4, applied: 0 })
  const set = (patch: Partial<Incline>) => {
    const next = { ...p, ...patch }
    if (next.muK > next.muS) next.muK = next.muS
    setP(next)
  }
  const r = analyse(p)
  const th = (p.angle * Math.PI) / 180
  const crit = criticalAngle(p.muS)
  const gv = groundVectors(p)
  const scale = 75 / Math.max(r.weight, Math.abs(p.applied), 1)
  const Ls = 280
  const A = [30, 270]
  const B = [30 + Ls * Math.cos(th), 270 - Ls * Math.sin(th)]
  const d = [Math.cos(th), -Math.sin(th)] // up the slope (SVG coordinates)
  const n = [-Math.sin(th), -Math.cos(th)] // away from the surface
  const centre = [A[0] + 0.55 * Ls * d[0] + 16 * n[0], A[1] + 0.55 * Ls * d[1] + 16 * n[1]]
  const toSvg = (v: { x: number; y: number }) => [v.x * scale, -v.y * scale]
  const compAlong = [-r.alongSlope * d[0] * scale, -r.alongSlope * d[1] * scale]
  const compInto = [-r.intoSlope * n[0] * scale, -r.intoSlope * n[1] * scale]

  return (
    <ModuleShell meta={meta}>
      <Section title="Forces and Newton’s laws in one paragraph">
        <Prose>
          <p>
            A <strong>force</strong> is a push or pull, measured in newtons (N), with a size and a direction. Three laws organise everything:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>First law.</strong> If the <em>net</em> force on an object is zero, its velocity does not change: it stays at rest, or keeps moving in a straight line at constant speed.
            </li>
            <li>
              <strong>Second law.</strong> If the net force is not zero, the object accelerates: <code>F<sub>net</sub> = ma</code>. The acceleration points in the direction of the net force.
            </li>
            <li>
              <strong>Third law.</strong> Forces come in pairs between <em>two different objects</em>: if A pushes B, B pushes A equally hard in the opposite direction. The two forces of a pair never act on the same object, so they never cancel each other.
            </li>
          </ul>
          <p>
            To use the second law you draw a <strong>free-body diagram</strong>: the object as a dot, with an arrow for every force acting <em>on it</em>. Then you add the arrows as vectors. The hardest part is usually the geometry, and a block on a ramp is the classic example.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: a block on a ramp">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Ramp angle (°)" value={p.angle} min={0} max={75} onChange={(angle) => set({ angle })} />
            <Slider label="Mass (kg)" value={p.m} min={1} max={20} onChange={(m) => set({ m })} />
            <Slider label="Static friction μs" value={p.muS} min={0} max={1.2} step={0.05} format={(x) => x.toFixed(2)} onChange={(muS) => set({ muS })} />
            <Slider label="Kinetic friction μk" value={p.muK} min={0} max={p.muS} step={0.05} format={(x) => x.toFixed(2)} onChange={(muK) => set({ muK })} />
            <Slider label="Applied force along ramp (N, + is up)" value={p.applied} min={-100} max={100} step={5} onChange={(applied) => set({ applied })} width="w-60" />
          </div>
        </Card>
        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,460px)_1fr]">
          <Card>
            <svg viewBox="0 0 440 300" className="h-auto w-full select-none" role="img" aria-label="Free-body diagram of a block on an incline">
              <polygon points={`${A[0]},${A[1]} ${B[0]},${B[1]} ${B[0]},${A[1]}`} className="fill-brand-soft stroke-line-strong" strokeWidth="1.5" />
              <g transform={`rotate(${-p.angle} ${centre[0]} ${centre[1]})`}>
                <rect x={centre[0] - 16} y={centre[1] - 16} width="32" height="32" className="fill-surface stroke-ink" strokeWidth="2" />
              </g>
              <Arrow x={centre[0]} y={centre[1]} dx={toSvg(gv.weight)[0]} dy={toSvg(gv.weight)[1]} cls="stroke-ink" label="W = mg" />
              <Arrow x={centre[0]} y={centre[1]} dx={toSvg(gv.normal)[0]} dy={toSvg(gv.normal)[1]} cls="stroke-brand" label="N" />
              <Arrow x={centre[0]} y={centre[1]} dx={toSvg(gv.friction)[0]} dy={toSvg(gv.friction)[1]} cls="stroke-warn" label="f" />
              <Arrow x={centre[0]} y={centre[1]} dx={toSvg(gv.applied)[0]} dy={toSvg(gv.applied)[1]} cls="stroke-ok" label="F" />
              {/* weight components, drawn dashed from the block */}
              <Arrow x={centre[0]} y={centre[1]} dx={compAlong[0]} dy={compAlong[1]} cls="stroke-muted" dashed />
              <Arrow x={centre[0]} y={centre[1]} dx={compInto[0]} dy={compInto[1]} cls="stroke-muted" dashed />
            </svg>
            <p className="mt-1 text-xs text-muted">
              Solid arrows are the real forces on the block: weight W, normal N (push from the surface), friction f and your applied force F. Dashed grey arrows are the two components of the weight: along the ramp and into the ramp.
            </p>
          </Card>
          <div className="space-y-4">
            <Card>
              <h3 className="text-sm font-semibold text-ink">What happens</h3>
              <p className="mt-1 text-lg font-semibold text-ink" aria-live="polite">
                {r.state === 'rest' ? 'The block stays at rest.' : r.state === 'down' ? 'The block slides down the ramp.' : 'The block slides up the ramp.'}
              </p>
              <p className="mt-2 text-sm tabular-nums text-soft">
                Net force along the ramp: {fmt(r.net, 4)} N<br />
                Acceleration: <strong className="text-ink">{fmt(r.a, 4)} m/s²</strong> {r.a > 0 ? '(up the ramp)' : r.a < 0 ? '(down the ramp)' : ''}
              </p>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-ink">The numbers</h3>
              <ul className="mt-1 space-y-1 text-sm tabular-nums text-soft">
                <li>Weight W = mg = {p.m} × {G} = {fmt(r.weight, 4)} N</li>
                <li>Along the ramp: mg sin θ = {fmt(r.alongSlope, 4)} N (down the ramp)</li>
                <li>Into the ramp: mg cos θ = {fmt(r.intoSlope, 4)} N</li>
                <li>Normal force N = mg cos θ = {fmt(r.normal, 4)} N</li>
                <li>Maximum static friction μs N = {fmt(r.frictionMax, 4)} N</li>
                <li>
                  Friction acting: {fmt(Math.abs(r.friction), 4)} N {r.friction > 0 ? 'up the ramp' : r.friction < 0 ? 'down the ramp' : ''} ({r.state === 'rest' ? 'static: only as big as needed' : 'kinetic: μk N'})
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </Section>

      <Section title="Why the weight is split into two parts">
        <Prose>
          <p>
            The weight points straight down, but the block can only slide <em>along</em> the ramp, and the surface only pushes <em>perpendicular</em> to itself. So we choose axes along and perpendicular to the ramp and split the weight into components. The ramp makes an angle θ with the ground, and the same angle θ appears between the weight and the perpendicular to the ramp. That gives:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>along the ramp:</strong> <code>mg sin θ</code> (grows with the angle: steeper ramps pull harder along the slope)
            </li>
            <li>
              <strong>into the ramp:</strong> <code>mg cos θ</code> (shrinks with the angle: steeper ramps press less)
            </li>
          </ul>
          <p>
            Perpendicular to the ramp the block does not accelerate, so the forces cancel there: <code>N = mg cos θ</code>. Along the ramp, forces may not cancel and the leftover is what accelerates the block. A quick check: at θ = 0 (flat) the along-ramp part is 0 and N = mg; at θ = 90° (a wall) N = 0 and the whole weight acts along the “ramp”.
          </p>
        </Prose>
      </Section>

      <Section title="Friction: static versus kinetic">
        <Prose>
          <p>
            <strong>Static friction</strong> adjusts itself to whatever is needed to keep the block still, up to a maximum of <code>μs N</code>. It is not always equal to μs N. <strong>Kinetic friction</strong> acts once the block is sliding and has the fixed size <code>μk N</code>, opposite to the motion. Usually μk &lt; μs, which is why it is harder to start something moving than to keep it moving.
          </p>
          <p>
            The block starts to slide when the pull along the ramp, <code>mg sin θ</code>, exceeds the maximum static friction, <code>μs mg cos θ</code>. Divide both sides by <code>mg cos θ</code> and you get <strong>tan θ = μs</strong>. The mass cancels, so this critical angle does not depend on mass. For μs = {p.muS.toFixed(2)} it is {fmt(crit, 4)}°.
          </p>
        </Prose>
        <Card className="mt-3">
          <Plot xDomain={[0, 80]} yDomain={[0, Math.max(r.weight, 10)]} label="Pull along the ramp and maximum static friction against angle">
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <>
                <path d={curvePath((a) => r.weight * Math.sin((a * Math.PI) / 180), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                <path d={curvePath((a) => p.muS * r.weight * Math.cos((a * Math.PI) / 180), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                <line x1={sx(p.angle)} x2={sx(p.angle)} y1={sy(y0)} y2={sy(y1)} strokeDasharray="4 4" className="stroke-muted" />
                <circle cx={sx(crit)} cy={sy(p.muS * r.weight * Math.cos((crit * Math.PI) / 180))} r="5.5" className="fill-ink stroke-surface" strokeWidth="2" />
              </>
            )}
          </Plot>
          <p className="mt-2 text-xs text-muted">Blue: the pull along the ramp, mg sin θ. Amber: the most friction can supply, μs mg cos θ. Where blue is above amber, the block slides. The black dot is the critical angle. The dashed line is your current angle.</p>
        </Card>
      </Section>

      <Section title="A recipe for any force problem">
        <Prose>
          <ol className="list-decimal space-y-1.5 pl-5">
            <li>Draw the object alone, and an arrow for every force <em>on</em> it (weight, normal, friction, tension, applied).</li>
            <li>Choose axes that suit the motion (along and perpendicular to the ramp).</li>
            <li>Resolve every force that is not on an axis into components.</li>
            <li>Write Newton’s second law for each axis: ΣF = ma. If an axis has no acceleration, ΣF = 0 there.</li>
            <li>Solve, and check units and direction.</li>
          </ol>
        </Prose>
        <div className="mt-4 space-y-3">
          <Note title="Worked example" tone="example">
            <p>
              A 10 kg block slides down a frictionless 30° ramp. Along the ramp the only force is mg sin θ, so ma = mg sin θ and <code>a = g sin θ = 9.8 × 0.5 = 4.9 m/s²</code>. The mass cancels: a heavy block and a light block accelerate equally.
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>
              Using sin and cos the wrong way round (check the angle-0 and angle-90 cases). Saying N = mg on a ramp (it is mg cos θ). Drawing “force of motion” or “force of acceleration”: they are not forces. Cancelling third-law pairs against each other (they act on different objects). Taking friction as always μs N instead of “up to” μs N.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A 10 kg block slides down a frictionless ramp inclined at 30°. What is its acceleration (m/s²)? Use g = 9.8.</>}
            answer={4.9}
            tolerance={0.05}
            hint="Along a frictionless ramp, a = g sin θ."
            explain={<>a = 9.8 × sin 30° = 9.8 × 0.5 = 4.9 m/s². The mass cancels.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>What is the normal force on a 5 kg block resting on a 30° ramp (N, one decimal)? Use g = 9.8.</>}
            answer={42.4}
            tolerance={0.2}
            hint="Perpendicular to the ramp, N balances the component of weight into the ramp."
            explain={<>N = mg cos θ = 5 × 9.8 × 0.866 ≈ 42.4 N (less than the weight, 49 N).</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>A block starts to slide when the ramp reaches the critical angle. If μs = 0.6, what is that angle (degrees, nearest whole number)?</>}
            answer={31}
            tolerance={0.5}
            hint="Sliding starts when tan θ = μs."
            explain={<>θ = arctan(0.6) ≈ 31.0°. Note that the mass does not matter.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>The Earth pulls down on a book with a force of 12 N. What is the Newton’s-third-law partner of that force?</>}
            options={['The table pushing up on the book with 12 N', 'The book pulling up on the Earth with 12 N', 'The book pushing down on the table with 12 N', 'There is none']}
            answer={1}
            hint="A third-law pair has the same type of force, acts on two different objects, and points opposite ways."
            explain={<>The pair is gravity between the book and the Earth: Earth pulls the book down, and the book pulls the Earth up. The table’s push is a separate force (it just happens to balance the weight when the book is at rest).</>}
          />
          <ChoiceQuestion
            number={5}
            prompt={<>A crate sits on a rough ramp and does not move. Which statement is true about the friction force on it?</>}
            options={['It equals μs N exactly', 'It equals the component of weight along the ramp', 'It is zero', 'It equals the weight']}
            answer={1}
            hint="The crate is not accelerating, so the forces along the ramp must cancel."
            explain={<>With no acceleration, the forces along the ramp cancel: static friction equals mg sin θ (up the ramp). It only equals μs N at the instant just before sliding.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
