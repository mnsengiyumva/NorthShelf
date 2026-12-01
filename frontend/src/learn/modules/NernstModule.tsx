import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { cellE0, deltaG, E0, electronsTransferred, kFromE0, nernst } from '../engines/nernst'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('nernst-electrochemistry')!
const METALS = Object.keys(E0)

export default function NernstModule() {
  const [cath, setCath] = useState('Cu')
  const [an, setAn] = useState('Zn')
  const [la, setLa] = useState(0) // log10 [anode ion]
  const [lc, setLc] = useState(0) // log10 [cathode ion]
  const [Tc, setTc] = useState(25)
  const T = Tc + 273.15
  const valid = cath !== an && E0[cath].E > E0[an].E
  const n = electronsTransferred(cath, an)
  const e0 = cellE0(cath, an)
  const Q = Math.pow(10, la - lc)
  const E = nernst(e0, n, Q, T)

  return (
    <ModuleShell meta={meta}>
      <Section title="A battery is a reaction that is not allowed to run in one place">
        <Prose>
          <p>
            In a redox reaction, electrons move from the species that is oxidised to the one that is reduced. A <strong>galvanic cell</strong> separates the two half-reactions: oxidation at the <strong>anode</strong>, reduction at the <strong>cathode</strong>, with the electrons forced through an external wire. The cell’s voltage measures how strongly the reaction pushes electrons. Each half-reaction has a <strong>standard reduction potential E°</strong> (volts, measured against hydrogen), so under standard conditions
          </p>
          <p className="text-ink">E°<sub>cell</sub> = E°<sub>cathode</sub> − E°<sub>anode</sub></p>
          <p>
            Never multiply E° by the number of electrons: potentials are per electron (an intensive quantity), so you do not scale them when balancing. The link to thermodynamics is ΔG° = −nFE°, since the electrical work obtained is charge × voltage (nF coulombs per mole of reaction times E volts), where F = 96 485 C/mol. So a positive E° means ΔG° &lt; 0, a spontaneous reaction; and since ΔG° = −RT ln K, this gives <strong>E° = (RT/nF) ln K</strong>.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: build a cell">
        <Card>
          <div className="flex flex-wrap items-center gap-4 text-sm text-soft">
            <label className="flex items-center gap-2">Cathode (reduced):
              <select value={cath} onChange={(e) => setCath(e.target.value)} className="rounded border border-line-strong bg-surface px-2 py-1 text-ink">{METALS.map((m) => <option key={m}>{m}</option>)}</select>
            </label>
            <label className="flex items-center gap-2">Anode (oxidised):
              <select value={an} onChange={(e) => setAn(e.target.value)} className="rounded border border-line-strong bg-surface px-2 py-1 text-ink">{METALS.map((m) => <option key={m}>{m}</option>)}</select>
            </label>
          </div>
          {!valid ? (
            <p className="mt-3 text-sm text-warn">Pick a cathode with a more positive E° than the anode, otherwise the cell runs in reverse (current flows the other way).</p>
          ) : (
            <>
              <p className="mt-3 text-sm tabular-nums text-soft">
                Cathode: {E0[cath].half} (E° = {E0[cath].E} V). Anode: {E0[an].half.split(' → ').reverse().join(' → ')} (E° = {E0[an].E} V, reversed).<br />
                E°<sub>cell</sub> = {E0[cath].E} − ({E0[an].E}) = <strong className="text-ink">{fmt(e0, 3)} V</strong>; electrons transferred n = {n}; ΔG° = −nFE° = <strong className="text-ink">{fmt(deltaG(n, e0), 4)} kJ/mol</strong>; K = <strong className="text-ink">{kFromE0(e0, n, T) > 1e6 ? kFromE0(e0, n, T).toExponential(2) : fmt(kFromE0(e0, n, T), 3)}</strong>.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
                <Slider label="log₁₀ [anode ion] (M)" value={la} min={-4} max={1} step={0.1} onChange={setLa} width="w-48" format={(v) => `10^${v.toFixed(1)}`} />
                <Slider label="log₁₀ [cathode ion] (M)" value={lc} min={-4} max={1} step={0.1} onChange={setLc} width="w-48" format={(v) => `10^${v.toFixed(1)}`} />
                <Slider label="Temperature (°C)" value={Tc} min={0} max={80} onChange={setTc} width="w-36" />
              </div>
              <div className="mt-3">
                <Plot xDomain={[-4, 4]} yDomain={[Math.max(0, e0 - 0.3), e0 + 0.3]} height={250} label="Cell potential against log of the reaction quotient">
                  {({ sx, sy, x0, x1, y0, y1 }) => (
                    <>
                      <path d={curvePath((x) => nernst(e0, n, Math.pow(10, x), T), x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                      <line x1={sx(0)} x2={sx(0)} y1={sy(y0)} y2={sy(y1)} strokeDasharray="4 4" className="stroke-muted" />
                      <circle cx={sx(Math.max(-4, Math.min(4, la - lc)))} cy={sy(Math.max(y0, Math.min(y1, E)))} r="6" className="fill-warn stroke-surface" strokeWidth="2" />
                    </>
                  )}
                </Plot>
                <p className="text-xs text-muted">E is a straight line in log Q with slope −2.303RT/nF (−0.0592/n V at 25 °C): each tenfold increase in Q lowers the voltage.</p>
              </div>
              <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
                Q = [anode ion]/[cathode ion] = 10<sup>{fmt(la - lc, 2)}</sup> = {fmt(Q, 3)}. Nernst: E = E° − (RT/nF) ln Q = {fmt(e0, 3)} − {fmt((8.314462618 * T) / (n * 96485.33212), 4)} × ln({fmt(Q, 3)}) = <strong className="text-ink">{fmt(E, 4)} V</strong>. The cell {E > 0 ? 'still does work' : 'is dead: it has reached equilibrium'}.
              </p>
            </>
          )}
        </Card>
      </Section>

      <Section title="The Nernst equation and a dying battery">
        <Prose>
          <p>
            Away from standard conditions the voltage depends on the reaction quotient Q. Starting from ΔG = ΔG° + RT ln Q and ΔG = −nFE, dividing by −nF gives
          </p>
          <p className="text-ink">E = E° − (RT/nF) ln Q</p>
          <p>
            As the cell discharges, products build up and reactants are used, so Q grows and E falls. When Q reaches K, E = 0 and ΔG = 0: the battery is flat (equilibrium). The same equation, applied to ions on two sides of a membrane, gives the voltage across a nerve cell membrane (the Nernst potential of potassium, ≈ −90 mV). A <strong>concentration cell</strong> uses the same metal on both sides, so E° = 0 and the whole voltage comes from the concentration difference. The same equation is how a pH meter works: a glass electrode’s potential changes by 59 mV per pH unit.
          </p>
        </Prose>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Doubling E° when you double a half-reaction (potentials are intensive). Subtracting in the wrong order (it is cathode minus anode, where both are reduction potentials). Putting solids (the metals) in Q (they do not appear). Mixing up which electrode is the anode: oxidation always happens at the anode, in both galvanic and electrolytic cells. Using the log₁₀ form (0.0592/n) with natural logarithms.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A cell has a silver cathode (E° = +0.80 V) and a zinc anode (E° = −0.76 V). What is E°<sub>cell</sub> (V)?</>} answer={1.56} tolerance={0.005} hint="Cathode minus anode." explain={<>0.80 − (−0.76) = 1.56 V.</>} />
          <NumberQuestion number={2} prompt={<>A Daniell cell (Zn/Cu, E° = 1.10 V, n = 2) has [Zn²⁺] = 1.0 M and [Cu²⁺] = 0.010 M. What is E (V, three decimals)?</>} answer={1.041} tolerance={0.002} hint="Q = [Zn²⁺]/[Cu²⁺] = 100. E = 1.10 − (0.0592/2) log 100." explain={<>1.10 − 0.0296 × 2 = 1.041 V.</>} />
          <ChoiceQuestion number={3} prompt={<>As a battery discharges, Q …</>} options={['Increases, so E decreases', 'Decreases, so E increases', 'Stays the same', 'Equals zero']} answer={0} hint="Reactants become products." explain={<>Products accumulate, Q rises, and E = E° − (RT/nF) ln Q falls until Q = K and E = 0.</>} />
          <NumberQuestion number={4} prompt={<>ΔG° for a reaction with n = 2 and E° = 0.50 V is?  (kJ/mol, nearest whole number)</>} answer={-96} tolerance={1} hint="ΔG° = −nFE°/1000." explain={<>−2 × 96 485 × 0.50 = −96 485 J ≈ −96 kJ/mol.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
