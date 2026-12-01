import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { conserved, equilibrium, peakTimes, simulate, smallPeriod } from '../engines/predprey'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('lotka-volterra')!

export default function LotkaVolterraModule() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(0.1)
  const [d, setD] = useState(0.02)
  const [g, setG] = useState(0.5)
  const [x0, setX0] = useState(40)
  const [y0, setY0] = useState(9)
  const p = { a, b, d, g }
  const eq = equilibrium(p)
  const T = 40
  const sim = useMemo(() => simulate(p, x0, y0, T, 4000), [a, b, d, g, x0, y0])
  const xs = sim.y.map((s) => s[0])
  const ys = sim.y.map((s) => s[1])
  const peaks = peakTimes(sim.t, xs)
  const period = peaks.length >= 2 ? (peaks[peaks.length - 1] - peaks[0]) / (peaks.length - 1) : NaN
  const V0 = conserved(p, x0, y0)
  const Vend = conserved(p, xs.at(-1)!, ys.at(-1)!)
  const ymax = Math.max(...xs, ...ys, eq.x, eq.y) * 1.08

  return (
    <ModuleShell meta={meta}>
      <Section title="A model of predators and prey as a dynamical system">
        <Prose>
          <p>
            Let x be the prey population (rabbits) and y the predators (foxes). Without foxes the rabbits grow exponentially at rate a. Foxes eat rabbits at a rate proportional to how often they meet, bxy. Foxes turn eaten rabbits into new foxes at rate dxy, and without food they die at rate g:
          </p>
          <p className="text-ink">dx/dt = ax − bxy, dy/dt = dxy − gy</p>
          <p>
            This is a nonlinear autonomous system, and it has no closed-form solution for x(t) and y(t). We analyse it qualitatively. <strong>Equilibria</strong> are where both derivatives vanish: either (0, 0) (extinction) or the coexistence point <strong>(x*, y*) = (g/d, a/b)</strong>. Notice that the prey equilibrium depends on the predator’s parameters and vice versa.
          </p>
          <p>
            Linearising at (x*, y*) gives a Jacobian with purely imaginary eigenvalues ±i√(ag), so small oscillations have period 2π/√(ag). Linearisation is inconclusive here (a centre), but the system has a conserved quantity, V = dx − g ln x + by − a ln y, that stays constant along every orbit. Level sets of V are closed curves, so every trajectory is a periodic cycle around the equilibrium: the populations rise and fall forever, with predators peaking after prey.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: cycles and phase portraits">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Prey growth a" value={a} min={0.4} max={2} step={0.05} onChange={setA} width="w-36" format={(v) => v.toFixed(2)} />
            <Slider label="Predation b" value={b} min={0.02} max={0.2} step={0.01} onChange={setB} width="w-36" format={(v) => v.toFixed(2)} />
            <Slider label="Conversion d" value={d} min={0.005} max={0.05} step={0.005} onChange={setD} width="w-36" format={(v) => v.toFixed(3)} />
            <Slider label="Predator death g" value={g} min={0.2} max={1.5} step={0.05} onChange={setG} width="w-36" format={(v) => v.toFixed(2)} />
            <Slider label="Initial prey" value={x0} min={5} max={100} step={5} onChange={setX0} width="w-36" />
            <Slider label="Initial predators" value={y0} min={2} max={30} step={1} onChange={setY0} width="w-36" />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Populations against time</p>
              <Plot xDomain={[0, T]} yDomain={[0, ymax]} height={260} label="Prey and predator populations over time">
                {({ sx, sy }) => (
                  <>
                    <path d={sim.t.map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(xs[i]).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <path d={sim.t.map((t, i) => `${i ? 'L' : 'M'}${sx(t).toFixed(1)} ${sy(ys[i]).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted"><span className="text-brand">■</span> Prey · <span className="text-warn">■</span> Predators. Predators lag prey by about a quarter cycle.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Phase portrait</p>
              <Plot xDomain={[0, ymax]} yDomain={[0, ymax]} height={260} label="Predators against prey: a closed orbit">
                {({ sx, sy }) => (
                  <>
                    <path d={sim.t.map((_, i) => `${i ? 'L' : 'M'}${sx(xs[i]).toFixed(1)} ${sy(ys[i]).toFixed(1)}`).join('')} fill="none" strokeWidth="2" className="stroke-brand" />
                    <circle cx={sx(eq.x)} cy={sy(eq.y)} r="5.5" className="fill-ok stroke-surface" strokeWidth="2" />
                    <circle cx={sx(x0)} cy={sy(y0)} r="4.5" className="fill-warn stroke-surface" strokeWidth="2" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">Green: equilibrium (g/d, a/b). Orange: starting point. The orbit closes on itself.</p>
            </div>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Equilibrium: prey g/d = <strong className="text-ink">{fmt(eq.x, 4)}</strong>, predators a/b = <strong className="text-ink">{fmt(eq.y, 4)}</strong></p>
            <p>Small-oscillation period 2π/√(ag) = <strong className="text-ink">{fmt(smallPeriod(p), 4)}</strong>; measured period {Number.isFinite(period) ? fmt(period, 4) : 'n/a (fewer than two peaks)'}</p>
            <p>Conserved V: start {fmt(V0, 6)}, end {fmt(Vend, 6)} (drift {fmt(Math.abs(Vend - V0), 3)} is numerical error)</p>
          </div>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="A surprising consequence">
            <p>Add a pesticide that kills both species at the same proportional rate. That lowers a and raises g, so the prey equilibrium g/d goes up and the predator equilibrium a/b goes down. Spraying helps the prey on average! This is Volterra’s principle, found when fishing during World War I (which cut fishing effort) raised the share of sharks in Adriatic catches.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Reading the time series as predators “chasing” prey with no lag (they follow prey with a delay). Assuming the populations settle to the equilibrium: in this model they cycle forever (real populations are damped by limits such as carrying capacity). Swapping which parameter sets which equilibrium. Using the linear period for a large cycle (big orbits are slower).</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>With a = 1, b = 0.1, d = 0.02, g = 0.5, what is the equilibrium prey population g/d?</>} answer={25} hint="x* = g/d." explain={<>0.5/0.02 = 25.</>} />
          <NumberQuestion number={2} prompt={<>Same parameters: what is the equilibrium predator population a/b?</>} answer={10} hint="y* = a/b." explain={<>1/0.1 = 10.</>} />
          <NumberQuestion number={3} prompt={<>Same parameters: what is the small-oscillation period 2π/√(ag) (time units, two decimals)?</>} answer={8.89} tolerance={0.02} hint="√(1 × 0.5) = 0.7071." explain={<>6.2832 / 0.7071 = 8.886.</>} />
          <ChoiceQuestion number={4} prompt={<>In the Lotka–Volterra model, which peaks first in each cycle?</>} options={['Predators', 'Prey', 'Both at the same time', 'Neither: they are constant']} answer={1} hint="Predators need food first." explain={<>Prey grow, then predators grow because food is plentiful and overshoot, then prey crash, then predators crash.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
