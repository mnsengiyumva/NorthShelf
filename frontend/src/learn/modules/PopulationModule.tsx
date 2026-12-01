import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { discreteLogistic, doublingTime, exponential, logistic, logisticRate, timeToReach } from '../engines/popgrowth'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('population-growth')!

export default function PopulationModule() {
  const [N0, setN0] = useState(50)
  const [r, setR] = useState(0.4)
  const [K, setK] = useState(1000)
  const [T, setT] = useState(20)
  const [map, setMap] = useState(2.8)
  const traj = discreteLogistic(0.2, map, 60)
  const tHalf = timeToReach(N0, r, K, K / 2)

  return (
    <ModuleShell meta={meta}>
      <Section title="Unlimited growth: the exponential model">
        <Prose>
          <p>
            If every individual has the same chance of reproducing, the population grows in proportion to its size: dN/dt = rN. The solution is <strong>N(t) = N₀eʳᵗ</strong>, where r is the per-capita growth rate. Growth looks slow at first and then explodes, and the population <strong>doubles</strong> every ln 2 / r time units, no matter how big it already is. Bacteria in fresh medium, or a new species arriving on an island, grow like this for a while.
          </p>
          <p>
            But no real population can do it for long: space, food and water run out. The environment has a <strong>carrying capacity K</strong>, the largest population it can sustain.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: exponential versus logistic">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Starting size N₀" value={N0} min={5} max={500} step={5} onChange={setN0} width="w-44" />
            <Slider label="Growth rate r" value={r} min={0.1} max={1} step={0.05} onChange={setR} width="w-44" />
            <Slider label="Carrying capacity K" value={K} min={200} max={2000} step={50} onChange={setK} width="w-44" />
            <Slider label="Time shown" value={T} min={5} max={40} onChange={setT} width="w-44" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, T]} yDomain={[0, K * 1.3]} height={300} label="Population against time: exponential and logistic">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <line x1={sx(0)} x2={sx(T)} y1={sy(K)} y2={sy(K)} strokeDasharray="5 4" className="stroke-muted" />
                  <text x={sx(T) - 4} y={sy(K) - 5} textAnchor="end" className="fill-muted text-[11px]">K = {K}</text>
                  <path d={curvePath((t) => exponential(N0, r, t), x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2" strokeDasharray="5 3" className="stroke-warn" />
                  <path d={curvePath((t) => logistic(N0, r, K, t), x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  {tHalf > 0 && tHalf < T && <circle cx={sx(tHalf)} cy={sy(K / 2)} r="5" className="fill-ok" />}
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Blue: logistic. Orange dashed: exponential. Green dot: the inflection point at N = K/2, where growth is fastest.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2">
            <p>Doubling time (early growth) = ln 2 / r = <strong className="text-ink">{fmt(doublingTime(r), 3)}</strong></p>
            <p>Fastest growth at N = K/2 = {K / 2}: <strong className="text-ink">{fmt(logisticRate(K / 2, r, K), 4)}</strong> per time unit</p>
            <p>Reaches K/2 at t = <strong className="text-ink">{N0 >= K / 2 ? '—' : fmt(tHalf, 3)}</strong></p>
            <p>At t = {T}: logistic {fmt(logistic(N0, r, K, T), 4)}, exponential {fmt(exponential(N0, r, T), 4)}</p>
          </div>
        </Card>
      </Section>

      <Section title="The logistic model">
        <Prose>
          <p>
            The logistic model adds a brake: <strong>dN/dt = rN(1 − N/K)</strong>. The factor (1 − N/K) is nearly 1 when the population is small (so it grows exponentially) and falls to 0 as N approaches K (growth stops). The curve is an S-shape (sigmoid). Because growth is rN(1 − N/K), a parabola in N, <strong>the growth rate is highest at N = K/2</strong>. This is why harvesting at about half the carrying capacity gives the maximum sustainable yield in fisheries.
          </p>
        </Prose>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <Note title="Small N (N ≪ K)"><p>Brake is off: growth ≈ rN, exponential.</p></Note>
          <Note title="N = K/2"><p>Maximum number of new individuals per unit time.</p></Note>
          <Note title="N → K"><p>Births balance deaths; the population levels off. Above K the growth rate is negative.</p></Note>
        </div>
      </Section>

      <Section title="When reproduction comes in generations">
        <Prose>
          <p>
            Many species (insects, annual plants) reproduce in discrete generations. Writing x as the population as a fraction of K, the discrete logistic map is <code>xₙ₊₁ = r xₙ (1 − xₙ)</code>. Surprisingly, a simple rule can behave in very different ways as the growth parameter r increases. Try values from 2.5 up to 3.9.
          </p>
        </Prose>
        <Card className="mt-3">
          <Slider label="Growth parameter r" value={map} min={1.5} max={4} step={0.05} onChange={setMap} width="w-64" format={(v) => v.toFixed(2)} />
          <Plot xDomain={[0, 60]} yDomain={[0, 1]} height={220} label="Discrete logistic map over 60 generations">
            {({ sx, sy }) => (
              <>
                <path d={traj.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join('')} fill="none" strokeWidth="2" className="stroke-brand" />
                {traj.map((v, i) => <circle key={i} cx={sx(i)} cy={sy(v)} r="2.5" className="fill-brand" />)}
              </>
            )}
          </Plot>
          <p className="mt-1 text-sm text-soft">
            {map < 3 ? `For r < 3 the population settles to a steady value (here ≈ ${fmt(1 - 1 / map, 3)}, which is 1 − 1/r).` : map < 3.57 ? 'Past r = 3 the population oscillates between two or more values (a cycle) and never settles.' : 'Beyond r ≈ 3.57 the behaviour is chaotic: no repeating pattern, and tiny differences in the start grow huge. Even simple deterministic models can be unpredictable.'}
          </p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Thinking K is a fixed biological constant (it depends on the environment and can change). Saying growth is fastest at K (it is zero at K; fastest at K/2). Reading the exponential doubling time as dependent on population size (it is constant). Using r from a continuous model in the discrete map (they are different parameters).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A bacterial culture grows exponentially with r = 0.693 per hour. How many hours does it take to double?</>}
            answer={1}
            tolerance={0.01}
            hint="Doubling time = ln 2 / r."
            explain={<>0.693 / 0.693 = 1 hour. After 6 hours it has doubled 6 times, a 64-fold increase.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A logistic population has K = 600. At what population size is it growing fastest?</>}
            answer={300}
            hint="The rate rN(1 − N/K) is a parabola in N."
            explain={<>The maximum of rN(1 − N/K) occurs at N = K/2 = 300.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>A population is above its carrying capacity (N &gt; K). In the logistic model it will…</>}
            options={['Keep growing', 'Decrease toward K', 'Stay constant', 'Go extinct']}
            answer={1}
            hint="Look at the sign of (1 − N/K)."
            explain={<>When N &gt; K, (1 − N/K) is negative, so dN/dt is negative and the population falls back toward K.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>Which best explains why real populations rarely grow exponentially for long?</>}
            options={['Individuals stop wanting to reproduce', 'Resources and space are limited, so growth per individual falls', 'The growth rate r is always zero', 'Exponential growth is impossible in any model']}
            answer={1}
            hint="Think about carrying capacity."
            explain={<>As the population approaches what the environment can support, competition lowers births and raises deaths, producing the logistic S-curve.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
