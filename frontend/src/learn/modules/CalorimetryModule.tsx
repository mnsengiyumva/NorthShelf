import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { DHF, enthalpyFromCalorimeter, heat, mixTemperature, reactionEnthalpy } from '../engines/hess'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('calorimetry-hess')!

const RXNS = [
  { label: 'Methane burns', r: ['CH4', 'O2'], p: ['CO2', 'H2O'] },
  { label: 'Propane burns', r: ['C3H8', 'O2'], p: ['CO2', 'H2O'] },
  { label: 'Ethanol burns', r: ['C2H5OH', 'O2'], p: ['CO2', 'H2O'] },
  { label: 'Limestone decomposes', r: ['CaCO3'], p: ['CaO', 'CO2'] },
  { label: 'Haber process', r: ['N2', 'H2'], p: ['NH3'] },
  { label: 'Thermite', r: ['Al', 'Fe2O3'], p: ['Al2O3', 'Fe'] },
]
const fm = (s: string) => s.replace(/(\d+)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[+d] ?? d).replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (x) => x)

export default function CalorimetryModule() {
  const [ri, setRi] = useState(0)
  const rx = RXNS[ri]
  const res = reactionEnthalpy(rx.r, rx.p)
  const [m1, setM1] = useState(100)
  const [T1, setT1] = useState(80)
  const [m2, setM2] = useState(200)
  const [T2, setT2] = useState(20)
  const Tf = mixTemperature(m1, 4.18, T1, m2, 4.18, T2)
  const [dT, setDT] = useState(6.5)
  const [mol, setMol] = useState(0.05)
  const dHcal = enthalpyFromCalorimeter(100, 4.18, dT, mol)
  const all = [...rx.r, ...rx.p]

  return (
    <ModuleShell meta={meta}>
      <Section title="Heat, temperature and enthalpy">
        <Prose>
          <p>
            <strong>Temperature</strong> measures how fast the particles move; <strong>heat</strong> q is the energy that flows between objects at different temperatures. How much heat it takes to change a temperature depends on the mass and on the material’s <strong>specific heat capacity</strong> c:
          </p>
          <p className="text-ink">q = m c ΔT</p>
          <p>
            Water has an unusually high c (4.18 J/g·°C), which is why it warms slowly and stores heat well; iron has only 0.449. At constant pressure the heat released or absorbed by a reaction is the <strong>enthalpy change ΔH</strong>. ΔH &lt; 0 is <strong>exothermic</strong> (heat flows out, the surroundings warm up); ΔH &gt; 0 is <strong>endothermic</strong> (heat flows in, things get cold).
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: mixing and the coffee-cup calorimeter">
        <Card>
          <p className="text-sm font-semibold text-ink">Mixing two water samples</p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Mass 1 (g)" value={m1} min={50} max={400} step={10} onChange={setM1} width="w-32" />
            <Slider label="Temp 1 (°C)" value={T1} min={0} max={100} onChange={setT1} width="w-32" />
            <Slider label="Mass 2 (g)" value={m2} min={50} max={400} step={10} onChange={setM2} width="w-32" />
            <Slider label="Temp 2 (°C)" value={T2} min={0} max={100} onChange={setT2} width="w-32" />
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft">
            Heat lost by the hot sample = heat gained by the cold one: m₁c(T₁ − T<sub>f</sub>) = m₂c(T<sub>f</sub> − T₂), so T<sub>f</sub> = (m₁T₁ + m₂T₂)/(m₁ + m₂) = <strong className="text-ink">{fmt(Tf, 4)} °C</strong>. Heat transferred: {fmt(Math.abs(heat(m1, 4.18, Tf - T1)), 4)} J.
          </p>
          <div className="mt-5 border-t border-line pt-3">
            <p className="text-sm font-semibold text-ink">A coffee-cup calorimeter</p>
            <p className="text-sm text-soft">A reaction in 100 g of water-like solution warms it. The solution absorbs the heat the reaction gives out: q<sub>reaction</sub> = −m c ΔT, and ΔH = q/n.</p>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-3">
              <Slider label="Temperature rise ΔT (°C)" value={dT} min={-8} max={12} step={0.5} onChange={setDT} width="w-44" />
              <Slider label="Moles reacted" value={mol} min={0.01} max={0.2} step={0.01} onChange={setMol} width="w-44" format={(v) => v.toFixed(2)} />
            </div>
            <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
              q = 100 × 4.18 × {dT} = {fmt(heat(100, 4.18, dT), 4)} J absorbed by the solution → ΔH = −{fmt(heat(100, 4.18, dT), 4)}/{mol} = <strong className="text-ink">{fmt(dHcal, 4)} kJ/mol</strong> ({dHcal < 0 ? 'exothermic' : dHcal > 0 ? 'endothermic' : 'no net heat'}).
            </p>
          </div>
        </Card>
      </Section>

      <Section title="Hess’s law: ΔH from formation enthalpies">
        <Prose>
          <p>
            Enthalpy is a <strong>state function</strong>: ΔH depends only on the start and end, not on the route. This is <strong>Hess’s law</strong>. It means you can add known reactions together (reversing a reaction flips the sign of ΔH; multiplying by n multiplies ΔH by n) to find a ΔH that is hard to measure. The most useful shortcut uses the <strong>standard enthalpy of formation ΔH°<sub>f</sub></strong>, the heat to make 1 mol of a compound from its elements (zero for elements in their standard state):
          </p>
          <p className="text-ink">ΔH°<sub>rxn</sub> = Σ n ΔH°<sub>f</sub>(products) − Σ n ΔH°<sub>f</sub>(reactants)</p>
        </Prose>
        <div className="mb-3 mt-3 flex flex-wrap gap-2" role="group" aria-label="Reaction">
          {RXNS.map((q, i) => (
            <button key={q.label} type="button" aria-pressed={i === ri} className={`${btnSecondary} ${i === ri ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setRi(i)}>{q.label}</button>
          ))}
        </div>
        {res && (
          <Card>
            <p className="text-lg text-ink">
              {rx.r.map((s, i) => `${res.coeffs[i] > 1 ? res.coeffs[i] + ' ' : ''}${fm(s)}`).join(' + ')} → {rx.p.map((s, i) => `${res.coeffs[rx.r.length + i] > 1 ? res.coeffs[rx.r.length + i] + ' ' : ''}${fm(s)}`).join(' + ')}
            </p>
            <table className="mt-3 w-full max-w-lg border-collapse text-sm tabular-nums">
              <thead><tr className="border-b border-line-strong text-left text-ink"><th className="py-1.5">Species</th><th>n</th><th>ΔH°f (kJ/mol)</th><th>n × ΔH°f</th></tr></thead>
              <tbody className="text-soft">
                {all.map((s, i) => (
                  <tr key={s + i} className="border-b border-line"><td className="py-1.5">{i < rx.r.length ? 'reactant ' : 'product '}{fm(s)}</td><td>{res.coeffs[i]}</td><td>{DHF[s]}</td><td>{fmt(res.coeffs[i] * DHF[s], 5)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="mt-2 text-sm tabular-nums text-soft">
              ΔH° = (products) − (reactants) = <strong className="text-ink">{fmt(res.dH, 5)} kJ</strong> per reaction as written, {res.dH < 0 ? 'exothermic' : 'endothermic'}. Water is the liquid, ΔH°f = −285.8.
            </p>
          </Card>
        )}
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Subtracting in the wrong order (it is products minus reactants). Forgetting to multiply by the coefficients. Using the wrong sign for the heat in a calorimeter: if the solution gets hotter the reaction was exothermic and ΔH is negative. Treating ΔH°f of elements like O₂ as non-zero.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>How much heat (kJ) is needed to warm 250 g of water from 20 °C to 60 °C? (c = 4.18 J/g·°C)</>} answer={41.8} tolerance={0.1} hint="q = m c ΔT = 250 × 4.18 × 40 J." explain={<>250 × 4.18 × 40 = 41 800 J = 41.8 kJ.</>} />
          <NumberQuestion number={2} prompt={<>150 g of water at 90 °C is mixed with 150 g at 10 °C. What is the final temperature (°C)?</>} answer={50} hint="Equal masses: the average." explain={<>(150 × 90 + 150 × 10)/300 = 50 °C.</>} />
          <ChoiceQuestion number={3} prompt={<>In a calorimeter the solution temperature falls during a reaction. The reaction is…</>} options={['Exothermic, ΔH < 0', 'Endothermic, ΔH > 0', 'At equilibrium', 'Impossible']} answer={1} hint="Where does the heat come from?" explain={<>The reaction absorbs heat from the solution, cooling it: endothermic, ΔH &gt; 0.</>} />
          <NumberQuestion number={4} prompt={<>CaCO₃ → CaO + CO₂. Using ΔH°f of −1206.9, −635.1 and −393.5 kJ/mol, what is ΔH° (kJ)?</>} answer={178.3} tolerance={0.2} hint="(−635.1 − 393.5) − (−1206.9)." explain={<>−1028.6 + 1206.9 = +178.3 kJ: endothermic, which is why limestone must be heated to make lime.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
