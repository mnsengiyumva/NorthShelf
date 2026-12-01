import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { bulletSpeed, collide, energyLost, kinetic, pendulumHeight } from '../engines/momentum'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('momentum-collisions')!

function Cart({ x, m, v, cls }: { x: number; m: number; v: number; cls: string }) {
  const w = 24 + m * 6
  return (
    <g>
      <rect x={x - w / 2} y={50} width={w} height={34} rx="4" className={cls} />
      <text x={x} y={72} textAnchor="middle" className="fill-surface text-[12px] font-semibold">{m} kg</text>
      {v !== 0 && (
        <>
          <line x1={x} y1={36} x2={x + v * 9} y2={36} strokeWidth="3" className="stroke-ink" />
          <polygon points={`${x + v * 9},36 ${x + v * 9 - Math.sign(v) * 8},31 ${x + v * 9 - Math.sign(v) * 8},41`} className="fill-ink" />
        </>
      )}
      <text x={x} y={22} textAnchor="middle" className="fill-soft text-[11px] tabular-nums">{fmt(v, 3)} m/s</text>
    </g>
  )
}

export default function MomentumModule() {
  const [m1, setM1] = useState(2)
  const [u1, setU1] = useState(5)
  const [m2, setM2] = useState(3)
  const [u2, setU2] = useState(-1)
  const [e, setE] = useState(1)
  const a = { m: m1, u: u1 }
  const b = { m: m2, u: u2 }
  const { v1, v2 } = collide(a, b, e)
  const p0 = m1 * u1 + m2 * u2
  const K0 = kinetic(m1, u1) + kinetic(m2, v2 * 0 + u2)
  const K1 = kinetic(m1, v1) + kinetic(m2, v2)
  const closing = u1 - u2 > 0
  const [mb, setMb] = useState(0.02)
  const [vb, setVb] = useState(300)
  const Mblock = 2
  const h = pendulumHeight(mb, Mblock, vb)

  return (
    <ModuleShell meta={meta}>
      <Section title="Momentum: the quantity that collisions cannot change">
        <Prose>
          <p>
            <strong>Momentum</strong> is p = mv: mass times velocity. It is a vector (the sign carries direction). Newton’s second law says force is the <em>rate of change of momentum</em>, so during a collision the two objects push on each other with equal and opposite forces for the same time. Each gains exactly the momentum the other loses. Therefore, if no outside force acts, <strong>total momentum is conserved</strong>, however messy the collision is:
          </p>
          <p className="text-ink">m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂</p>
          <p>
            That one equation has two unknowns (v₁, v₂), so we need one more fact about the collision. Kinetic energy tells us how “bouncy” it is. The <strong>coefficient of restitution</strong> e is the ratio of the speed of separation to the speed of approach: e = (v₂ − v₁)/(u₁ − u₂). It runs from <strong>e = 1</strong> (perfectly elastic, no energy lost) to <strong>e = 0</strong> (perfectly inelastic, the objects stick together). The two equations together give
          </p>
          <p className="text-ink tabular-nums">v₁ = [m₁u₁ + m₂u₂ + m₂e(u₂ − u₁)] / (m₁ + m₂), v₂ = [m₁u₁ + m₂u₂ + m₁e(u₁ − u₂)] / (m₁ + m₂)</p>
        </Prose>
      </Section>

      <Section title="Experiment: a collision on a track">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="m₁ (kg)" value={m1} min={1} max={8} onChange={setM1} width="w-32" />
            <Slider label="u₁ (m/s)" value={u1} min={-8} max={8} onChange={setU1} width="w-32" />
            <Slider label="m₂ (kg)" value={m2} min={1} max={8} onChange={setM2} width="w-32" />
            <Slider label="u₂ (m/s)" value={u2} min={-8} max={8} onChange={setU2} width="w-32" />
            <Slider label="Restitution e" value={e} min={0} max={1} step={0.05} onChange={setE} width="w-40" format={(v) => v.toFixed(2)} />
          </div>
          {!closing && <p className="mt-2 text-sm text-warn">With these velocities the carts never meet (cart 1 is not catching up with cart 2). Increase u₁ or decrease u₂.</p>}
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Before</p>
              <svg viewBox="0 0 340 100" className="w-full" role="img" aria-label="Before the collision"><line x1="0" y1="85" x2="340" y2="85" className="stroke-muted" /><Cart x={90} m={m1} v={u1} cls="fill-brand" /><Cart x={250} m={m2} v={u2} cls="fill-warn" /></svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">After</p>
              <svg viewBox="0 0 340 100" className="w-full" role="img" aria-label="After the collision"><line x1="0" y1="85" x2="340" y2="85" className="stroke-muted" /><Cart x={90} m={m1} v={closing ? v1 : u1} cls="fill-brand" /><Cart x={250} m={m2} v={closing ? v2 : u2} cls="fill-warn" /></svg>
            </div>
          </div>
          {closing && (
            <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
              <p>Total momentum before: {fmt(p0, 4)} kg·m/s · after: <strong className="text-ink">{fmt(m1 * v1 + m2 * v2, 4)}</strong> (conserved ✓)</p>
              <p>Kinetic energy before: {fmt(K0, 4)} J · after: <strong className="text-ink">{fmt(K1, 4)}</strong> J</p>
              <p>Energy lost: <strong className="text-ink">{fmt(energyLost(a, b, e), 4)} J</strong> ({K0 > 0 ? fmt((100 * energyLost(a, b, e)) / K0, 3) : 0}%), turned into heat, sound and deformation</p>
              <p>Speed of separation / approach = {fmt(v2 - v1, 3)} / {fmt(u1 - u2, 3)} = e = {fmt((v2 - v1) / (u1 - u2), 3)}</p>
            </div>
          )}
          <p className="mt-2 text-xs text-muted">Try: equal masses with e = 1 (the carts swap velocities); a heavy cart hitting a light one; e = 0 (they move together at the centre-of-mass velocity).</p>
        </Card>
      </Section>

      <Section title="Impulse, and a ballistic pendulum">
        <Prose>
          <p>
            <strong>Impulse</strong> J = FΔt = Δp: the change in momentum equals the force times the time it acts. That is why airbags and crumple zones save lives: the same change in momentum spread over a longer time Δt means a smaller average force. A 1000 kg car stopping from 20 m/s changes momentum by 20 000 kg·m/s; over 0.1 s that is 200 kN, over 0.5 s only 40 kN.
          </p>
          <p>
            A <strong>ballistic pendulum</strong> shows both conservation laws working in sequence: the bullet embeds in the block in an inelastic collision (momentum conserved, energy not), and then the block swings up, converting kinetic to potential energy (energy conserved, momentum not, because gravity and the string act).
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Bullet mass (kg)" value={mb} min={0.005} max={0.05} step={0.005} onChange={setMb} width="w-40" format={(v) => v.toFixed(3)} />
            <Slider label="Bullet speed (m/s)" value={vb} min={100} max={600} step={10} onChange={setVb} width="w-40" />
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft">
            Step 1 (momentum): speed just after = mv/(m + M) = {fmt(mb * vb / (mb + Mblock), 4)} m/s (block {Mblock} kg). Step 2 (energy): h = v²/2g = <strong className="text-ink">{fmt(h * 100, 4)} cm</strong>. Working backwards from h: v = (m + M)/m × √(2gh) = {fmt(bulletSpeed(mb, Mblock, h), 4)} m/s ✓.
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="Which law for which stage?"><p>During the very short collision use momentum (external forces are negligible). Afterwards, if only gravity and a string act, use energy. Mixing them up is the most common mistake: you cannot use energy conservation through an inelastic collision.</p></Note>
          <Note title="Common mistakes" tone="warn"><p>Dropping the signs (momentum is a vector: a cart moving left has negative p). Assuming kinetic energy is conserved in every collision (only when e = 1). Forgetting that “stick together” means e = 0, not zero final speed.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A 2 kg cart at 5 m/s hits a stationary 3 kg cart and they stick together. What is their speed (m/s)?</>} answer={2} hint="Total momentum 10 kg·m/s is shared by 5 kg." explain={<>v = (2 × 5)/(2 + 3) = 2 m/s.</>} />
          <NumberQuestion number={2} prompt={<>How much kinetic energy was lost in that collision (J)?</>} answer={15} hint="Before: ½(2)(25) = 25 J. After: ½(5)(2²) = 10 J." explain={<>25 − 10 = 15 J (60% of the original energy).</>} />
          <ChoiceQuestion number={3} prompt={<>A 1 kg ball moving at 4 m/s elastically hits a stationary 1 kg ball head-on. Afterwards…</>} options={['Both move at 2 m/s', 'The first stops and the second moves at 4 m/s', 'Both stop', 'The first bounces back at 4 m/s']} answer={1} hint="Equal masses, e = 1: velocities swap." explain={<>With equal masses and e = 1, the objects exchange velocities, as in Newton’s cradle.</>} />
          <NumberQuestion number={4} prompt={<>A 1200 kg car changes velocity by 15 m/s in 0.3 s during a crash. What is the average force (kN)?</>} answer={60} hint="F = Δp/Δt = 1200 × 15 / 0.3." explain={<>18000/0.3 = 60 000 N = 60 kN. Doubling the stopping time would halve this.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
