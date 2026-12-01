import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { apparent, rate, saturation, substrateFor, type Inhibition } from '../engines/enzyme'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('enzyme-kinetics')!

const KINDS: { id: Inhibition; label: string; note: string }[] = [
  { id: 'none', label: 'No inhibitor', note: '' },
  { id: 'competitive', label: 'Competitive', note: 'The inhibitor competes with the substrate for the active site. Km looks larger; Vmax is unchanged because enough substrate can win the site back. Lines on the double-reciprocal plot meet on the y-axis.' },
  { id: 'noncompetitive', label: 'Noncompetitive', note: 'The inhibitor binds elsewhere and reduces the number of working enzymes. Vmax falls; Km is unchanged. Lines meet on the x-axis.' },
  { id: 'uncompetitive', label: 'Uncompetitive', note: 'The inhibitor binds only to the enzyme–substrate complex. Both Vmax and Km fall by the same factor. Lines are parallel.' },
]

export default function EnzymeModule() {
  const [Vmax, setVmax] = useState(100)
  const [Km, setKm] = useState(5)
  const [S, setS] = useState(5)
  const [kind, setKind] = useState<Inhibition>('none')
  const [I, setI] = useState(5)
  const Ki = 5
  const e = { Vmax, Km }
  const inh = apparent(e, kind, I, Ki)
  const showInh = kind !== 'none'
  const [view, setView] = useState<'mm' | 'lb'>('mm')
  const [frac, setFrac] = useState(0.9)

  return (
    <ModuleShell meta={meta}>
      <Section title="Enzymes: biological catalysts">
        <Prose>
          <p>
            An <strong>enzyme</strong> speeds up a reaction by binding its <strong>substrate</strong> at an <strong>active site</strong>, forming an enzyme–substrate complex that is converted to product: E + S ⇌ ES → E + P. Enzymes are not used up, and they work at very high speed, but there are only so many of them. That limit is the key to their kinetics.
          </p>
          <p>
            At low substrate concentration there are plenty of free enzymes and the rate rises almost in proportion to [S]. At high concentration <em>every</em> enzyme is busy, so the rate cannot rise any further: it saturates at <strong>V<sub>max</sub></strong>. The <strong>Michaelis–Menten equation</strong> captures this:
          </p>
          <p className="text-ink">v = V<sub>max</sub>[S] / (K<sub>m</sub> + [S])</p>
          <p>
            <strong>K<sub>m</sub></strong> is the substrate concentration at which the rate is exactly half of V<sub>max</sub>. A small K<sub>m</sub> means the enzyme reaches its top speed at low substrate: it binds the substrate tightly (high affinity).
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: the saturation curve">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Vmax" value={Vmax} min={20} max={200} step={10} onChange={setVmax} width="w-36" />
            <Slider label="Km" value={Km} min={1} max={20} step={0.5} onChange={setKm} width="w-36" />
            <Slider label="Substrate [S]" value={S} min={0} max={50} step={0.5} onChange={setS} width="w-44" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 50]} yDomain={[0, 210]} height={290} label="Reaction rate against substrate concentration">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <line x1={sx(0)} x2={sx(50)} y1={sy(Vmax)} y2={sy(Vmax)} strokeDasharray="5 4" className="stroke-muted" />
                  <line x1={sx(Km)} x2={sx(Km)} y1={sy(0)} y2={sy(Vmax / 2)} strokeDasharray="4 4" className="stroke-ok" />
                  <line x1={sx(0)} x2={sx(Km)} y1={sy(Vmax / 2)} y2={sy(Vmax / 2)} strokeDasharray="4 4" className="stroke-ok" />
                  <path d={curvePath((x) => rate(e, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <circle cx={sx(S)} cy={sy(rate(e, S))} r="6" className="fill-warn stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Dashed grey: Vmax. Green: at [S] = Km the rate is Vmax/2.</p>
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
            v = {Vmax} × {fmt(S, 3)} / ({Km} + {fmt(S, 3)}) = <strong className="text-ink">{fmt(rate(e, S), 4)}</strong> ({(100 * saturation(e, S)).toFixed(1)}% of Vmax)
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-soft">
            <Slider label="Target fraction of Vmax" value={frac} min={0.1} max={0.99} step={0.01} onChange={setFrac} width="w-48" format={(v) => `${Math.round(v * 100)}%`} />
            <p className="tabular-nums">Needs [S] = Km f/(1 − f) = <strong className="text-ink">{fmt(substrateFor(e, frac), 4)}</strong>. Getting close to Vmax takes a lot of substrate: 90% needs 9 × Km, 99% needs 99 × Km.</p>
          </div>
        </Card>
      </Section>

      <Section title="The double-reciprocal (Lineweaver–Burk) plot, and inhibitors">
        <Prose>
          <p>
            A saturation curve is hard to measure Vmax from, because you never quite reach it. Taking reciprocals turns the equation into a straight line: <code>1/v = (K<sub>m</sub>/V<sub>max</sub>)(1/[S]) + 1/V<sub>max</sub></code>. Plotting 1/v against 1/[S], the <strong>y-intercept is 1/V<sub>max</sub></strong>, the <strong>x-intercept is −1/K<sub>m</sub></strong> and the slope is K<sub>m</sub>/V<sub>max</sub>. Inhibitors change this line in characteristic ways, which is how biochemists identify how a drug works.
          </p>
        </Prose>
        <div className="mb-3 mt-3 flex flex-wrap gap-2" role="group" aria-label="Inhibitor type">
          {KINDS.map((k) => (
            <button key={k.id} type="button" aria-pressed={k.id === kind} className={`${btnSecondary} ${k.id === kind ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setKind(k.id)}>
              {k.label}
            </button>
          ))}
        </div>
        <Card>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {showInh && <Slider label="Inhibitor [I] (Ki = 5)" value={I} min={0} max={20} step={0.5} onChange={setI} width="w-44" />}
            <div className="flex gap-2" role="group" aria-label="Plot type">
              <button type="button" aria-pressed={view === 'mm'} className={`${btnSecondary} ${view === 'mm' ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setView('mm')}>Rate vs [S]</button>
              <button type="button" aria-pressed={view === 'lb'} className={`${btnSecondary} ${view === 'lb' ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setView('lb')}>1/v vs 1/[S]</button>
            </div>
          </div>
          {view === 'mm' ? (
            <Plot xDomain={[0, 50]} yDomain={[0, 210]} height={270} label="Rate with and without inhibitor">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((x) => rate(e, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  {showInh && <path d={curvePath((x) => rate(inh, x), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />}
                </>
              )}
            </Plot>
          ) : (
            <Plot xDomain={[-0.5, 2]} yDomain={[-0.1, 0.5]} height={270} label="Lineweaver-Burk plot">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <line x1={sx(x0)} x2={sx(x1)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                  <line x1={sx(0)} x2={sx(0)} y1={sy(y0)} y2={sy(y1)} className="stroke-muted" />
                  <path d={curvePath((x) => (Km / Vmax) * x + 1 / Vmax, x0, x1, y0, y1, sx, sy, 2)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  {showInh && <path d={curvePath((x) => (inh.Km / inh.Vmax) * x + 1 / inh.Vmax, x0, x1, y0, y1, sx, sy, 2)} fill="none" strokeWidth="2.5" className="stroke-warn" />}
                </>
              )}
            </Plot>
          )}
          <p className="mt-1 text-xs text-muted">Blue: no inhibitor. Orange: with inhibitor.</p>
          {showInh && (
            <p className="mt-1 text-sm tabular-nums text-soft">
              Apparent Vmax = {fmt(inh.Vmax, 4)} (was {Vmax}); apparent Km = {fmt(inh.Km, 4)} (was {Km}). {KINDS.find((k) => k.id === kind)!.note}
            </p>
          )}
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="What else affects enzymes?">
            <p>Temperature (rates rise, then the protein <em>denatures</em> and activity collapses), pH (each enzyme has an optimum, e.g. pepsin ≈ 2, trypsin ≈ 8) and the amount of enzyme (Vmax is proportional to the enzyme concentration).</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Saying Km is “the substrate concentration at Vmax” (it is at Vmax/2). Thinking a competitive inhibitor lowers Vmax (it does not, high substrate overcomes it). Reading the Lineweaver–Burk x-intercept as Km (it is −1/Km). Believing enzymes are used up.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>An enzyme has Vmax = 80 µmol/min and Km = 4 mM. What is the rate at [S] = 4 mM (µmol/min)?</>}
            answer={40}
            hint="[S] = Km gives half of Vmax."
            explain={<>v = 80 × 4/(4 + 4) = 40, which is Vmax/2.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>Using the same enzyme, what is the rate at [S] = 36 mM (µmol/min)?</>}
            answer={72}
            hint="v = 80 × 36/(4 + 36)."
            explain={<>80 × 36/40 = 72, which is 90% of Vmax (36 = 9 × Km).</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>On a Lineweaver–Burk plot, a competitive inhibitor changes the line so that…</>}
            options={['The y-intercept is the same, the slope is steeper', 'The slope is the same, the y-intercept is higher', 'The lines are parallel', 'The x-intercept is the same, the y-intercept is higher']}
            answer={0}
            hint="Vmax (the y-intercept 1/Vmax) is unchanged for a competitive inhibitor."
            explain={<>Competitive inhibition raises apparent Km but leaves Vmax unchanged, so the lines share a y-intercept and the inhibited one has the larger slope Km/Vmax.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>Doubling the enzyme concentration (with plenty of substrate) will…</>}
            options={['Double Vmax', 'Halve Km', 'Leave the rate unchanged', 'Double Km']}
            answer={0}
            hint="Vmax = kcat × [E]total."
            explain={<>More enzyme molecules means more catalytic sites working, so Vmax doubles. Km, a property of the enzyme–substrate pair, stays the same.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
