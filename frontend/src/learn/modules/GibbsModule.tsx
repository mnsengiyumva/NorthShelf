import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { classify, crossover, dGfromK, equilibriumConstant, gibbs, vantHoff } from '../engines/gibbs'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('gibbs-free-energy')!

export default function GibbsModule() {
  const [dH, setDH] = useState(178)
  const [dS, setDS] = useState(161)
  const [T, setT] = useState(900)
  const dG = gibbs(dH, dS, T)
  const Tc = crossover(dH, dS)
  const K = equilibriumConstant(dG, T)
  const [K1, setK1] = useState(10)
  const [Tb, setTb] = useState(400)
  const Ktemp = vantHoff(K1, 298.15, Tb, dH)

  return (
    <ModuleShell meta={meta}>
      <Section title="What makes a reaction go?">
        <Prose>
          <p>
            Many spontaneous reactions release heat (ΔH &lt; 0), but ice melts at room temperature while absorbing heat (ΔH &gt; 0). Something besides energy must matter. It is <strong>entropy S</strong>, a measure of how many ways energy and matter can be arranged: gases have more than liquids, which have more than solids; more particles mean more entropy. Nature favours both lower energy <em>and</em> higher disorder. J. Willard Gibbs combined them into one quantity, the <strong>Gibbs free energy</strong>:
          </p>
          <p className="text-ink">ΔG = ΔH − TΔS</p>
          <p>
            A reaction is <strong>spontaneous</strong> (it can proceed on its own) when ΔG &lt; 0, is at equilibrium when ΔG = 0, and is non-spontaneous when ΔG &gt; 0. Note the units: ΔH is in kJ but ΔS is in J/K, so convert (divide by 1000) before combining. Temperature must be in kelvin.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: when does temperature flip the answer?">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="ΔH (kJ/mol)" value={dH} min={-200} max={200} step={2} onChange={setDH} width="w-48" />
            <Slider label="ΔS (J/mol·K)" value={dS} min={-250} max={250} step={5} onChange={setDS} width="w-48" />
            <Slider label="Temperature (K)" value={T} min={100} max={2000} step={10} onChange={setT} width="w-48" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[100, 2000]} yDomain={[-300, 300]} height={280} label="Gibbs free energy against temperature">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <line x1={sx(x0)} x2={sx(x1)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                  <path d={curvePath((t) => gibbs(dH, dS, t), x0, x1, y0, y1, sx, sy, 2)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  {Tc && Tc > 100 && Tc < 2000 && <circle cx={sx(Tc)} cy={sy(0)} r="5" className="fill-ok" />}
                  <circle cx={sx(T)} cy={sy(Math.max(y0, Math.min(y1, dG)))} r="6" className="fill-warn stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">ΔG is a straight line in T: the intercept is ΔH and the slope is −ΔS. Below zero (the axis) the reaction is spontaneous. Green dot: the crossover temperature.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>ΔG = {dH} − {T}({dS})/1000 = <strong className="text-ink">{fmt(dG, 4)} kJ/mol</strong> → {dG < -0.05 ? 'spontaneous' : dG > 0.05 ? 'not spontaneous' : 'at equilibrium'}</p>
            <p>Case: <strong className="text-ink">{classify(dH, dS)}</strong>{Tc && Tc > 0 && classify(dH, dS).includes('T') ? <> (crossover at T = ΔH/ΔS = {fmt(Tc, 4)} K)</> : null}</p>
            <p>Equilibrium constant K = e<sup>−ΔG/RT</sup> = <strong className="text-ink">{K > 1e6 || K < 1e-6 ? K.toExponential(2) : fmt(K, 4)}</strong></p>
            <p>Check: ΔG = −RT ln K = {fmt(dGfromK(K, T), 4)} kJ/mol</p>
          </div>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-4">
          <Note title="ΔH − , ΔS +"><p>Always spontaneous. Energy down, disorder up.</p></Note>
          <Note title="ΔH + , ΔS −"><p>Never spontaneous at any temperature.</p></Note>
          <Note title="ΔH + , ΔS +"><p>Spontaneous at high T, where the −TΔS term wins (melting, evaporation, limestone decomposing).</p></Note>
          <Note title="ΔH − , ΔS −"><p>Spontaneous at low T (freezing, many synthesis reactions).</p></Note>
        </div>
      </Section>

      <Section title="ΔG and the equilibrium constant">
        <Prose>
          <p>
            ΔG tells you the <em>direction</em>; the equilibrium constant K tells you <em>how far</em>. They are linked by <strong>ΔG° = −RT ln K</strong> (R = 8.314 J/mol·K). A negative ΔG° means K &gt; 1 (products favoured), zero means K = 1, positive means K &lt; 1. The relationship is exponential: every 5.7 kJ/mol of ΔG° at 25 °C changes K by a factor of 10.
          </p>
          <p>
            How does K change with temperature? Writing ΔG° = ΔH° − TΔS° gives ln K = −ΔH°/RT + ΔS°/R, a straight line against 1/T with slope −ΔH°/R. This is the <strong>van ’t Hoff equation</strong> and it is Le Chatelier’s principle in numbers: for an endothermic reaction, heating <em>raises</em> K; for an exothermic one, heating lowers K.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="K at 298 K" value={K1} min={0.01} max={100} step={0.01} onChange={setK1} width="w-44" />
            <Slider label="New temperature (K)" value={Tb} min={250} max={800} step={10} onChange={setTb} width="w-44" />
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft">With ΔH = {dH} kJ/mol (from above): K at {Tb} K = {fmt(Ktemp, 4)}. {dH > 0 ? 'Endothermic: K rises as T rises.' : dH < 0 ? 'Exothermic: K falls as T rises (why ammonia synthesis loses yield when hotter, even though it runs faster).' : 'ΔH = 0: K does not depend on T.'}</p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Mixing kJ and J (the classic error). Using °C instead of K. Assuming “spontaneous” means “fast” (ΔG says nothing about rate; diamond → graphite is spontaneous but takes forever). Forgetting that ΔH and ΔS are roughly constant with T, but ΔG is not.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>ΔH = −92 kJ/mol and ΔS = −199 J/mol·K. What is ΔG at 298 K (kJ/mol, nearest whole number)?</>} answer={-33} tolerance={1} hint="ΔG = −92 − 298(−199)/1000." explain={<>−92 + 59.3 = −32.7 ≈ −33 kJ/mol: spontaneous at 298 K.</>} />
          <NumberQuestion number={2} prompt={<>ΔH = +30 kJ/mol, ΔS = +100 J/mol·K. Above what temperature (K) is the reaction spontaneous?</>} answer={300} hint="T = ΔH/ΔS with consistent units: 30000 J / 100 J/K." explain={<>30 000/100 = 300 K. Above this the −TΔS term outweighs ΔH.</>} />
          <ChoiceQuestion number={3} prompt={<>ΔG° = −11.4 kJ/mol at 298 K. K is about…</>} options={['0.01', '1', '100', '1 000 000']} answer={2} hint="Each −5.7 kJ/mol is a factor of 10 in K." explain={<>−11.4 is two steps of −5.7, so K ≈ 10² = 100.</>} />
          <ChoiceQuestion number={4} prompt={<>An exothermic reaction at equilibrium is heated. K…</>} options={['Increases', 'Decreases', 'Is unchanged', 'Becomes zero']} answer={1} hint="Heat is a product of an exothermic reaction." explain={<>Heating adds a “product” so the equilibrium shifts left and K falls (van ’t Hoff).</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
