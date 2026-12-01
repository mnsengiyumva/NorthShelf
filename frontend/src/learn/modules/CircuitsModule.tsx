import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { parallel, R, resistance, series, solve, totalCurrent, totalPower, type Node } from '../engines/circuits'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('circuits')!

type Kind = 'series' | 'parallel' | 'mixed'
const NOTES: Record<Kind, string> = {
  series: 'One path: the same current flows through every resistor, and the voltages across them add up to the source voltage.',
  parallel: 'Separate branches: every resistor has the full source voltage across it, and the branch currents add up to the total current.',
  mixed: 'R1 is in series with the parallel pair R2 and R3. Work from the inside out: combine the parallel pair first, then add R1.',
}

function build(kind: Kind, r: number[]): Node {
  const [a, b, c] = r
  if (kind === 'series') return series(R('R1', a), R('R2', b), R('R3', c))
  if (kind === 'parallel') return parallel(R('R1', a), R('R2', b), R('R3', c))
  return series(R('R1', a), parallel(R('R2', b), R('R3', c)))
}

function Resistor({ x, y, w = 46, label, vertical = false }: { x: number; y: number; w?: number; label: string; vertical?: boolean }) {
  return vertical ? (
    <g>
      <rect x={x - 9} y={y} width="18" height={w} className="fill-surface stroke-ink" strokeWidth="2" />
      <text x={x + 16} y={y + w / 2 + 4} fontSize="12" className="fill-ink">{label}</text>
    </g>
  ) : (
    <g>
      <rect x={x} y={y - 9} width={w} height="18" className="fill-surface stroke-ink" strokeWidth="2" />
      <text x={x + w / 2} y={y - 14} fontSize="12" textAnchor="middle" className="fill-ink">{label}</text>
    </g>
  )
}

function Diagram({ kind, V }: { kind: Kind; V: number }) {
  const wire = 'stroke-muted'
  return (
    <svg viewBox="0 0 400 200" className="h-auto w-full" role="img" aria-label={`${kind} circuit diagram`}>
      {/* battery on the left */}
      <line x1="40" x2="40" y1="60" y2="92" strokeWidth="2" className={wire} />
      <line x1="30" x2="50" y1="92" y2="92" strokeWidth="3" className="stroke-ink" />
      <line x1="34" x2="46" y1="100" y2="100" strokeWidth="3" className="stroke-ink" />
      <line x1="40" x2="40" y1="100" y2="150" strokeWidth="2" className={wire} />
      <text x="54" y="100" fontSize="12" className="fill-ink">{V} V</text>
      {kind === 'series' && (
        <>
          <polyline points="40,60 90,60" fill="none" strokeWidth="2" className={wire} />
          <Resistor x={90} y={60} label="R1" />
          <polyline points="136,60 170,60" fill="none" strokeWidth="2" className={wire} />
          <Resistor x={170} y={60} label="R2" />
          <polyline points="216,60 250,60" fill="none" strokeWidth="2" className={wire} />
          <Resistor x={250} y={60} label="R3" />
          <polyline points="296,60 340,60 340,150 40,150" fill="none" strokeWidth="2" className={wire} />
        </>
      )}
      {kind === 'parallel' && (
        <>
          <polyline points="40,60 340,60 340,150 40,150" fill="none" strokeWidth="2" className={wire} />
          {[110, 200, 290].map((x, i) => (
            <g key={x}>
              <line x1={x} x2={x} y1="60" y2="78" strokeWidth="2" className={wire} />
              <Resistor x={x} y={78} w={50} label={`R${i + 1}`} vertical />
              <line x1={x} x2={x} y1="128" y2="150" strokeWidth="2" className={wire} />
            </g>
          ))}
        </>
      )}
      {kind === 'mixed' && (
        <>
          <polyline points="40,60 80,60" fill="none" strokeWidth="2" className={wire} />
          <Resistor x={80} y={60} label="R1" />
          <polyline points="126,60 340,60 340,150 40,150" fill="none" strokeWidth="2" className={wire} />
          {[220, 300].map((x, i) => (
            <g key={x}>
              <line x1={x} x2={x} y1="60" y2="78" strokeWidth="2" className={wire} />
              <Resistor x={x} y={78} w={50} label={`R${i + 2}`} vertical />
              <line x1={x} x2={x} y1="128" y2="150" strokeWidth="2" className={wire} />
            </g>
          ))}
        </>
      )}
    </svg>
  )
}

export default function CircuitsModule() {
  const [kind, setKind] = useState<Kind>('mixed')
  const [V, setV] = useState(12)
  const [ohms, setOhms] = useState([10, 20, 30])
  const net = build(kind, ohms)
  const res = solve(net, V)
  const Req = resistance(net)
  const Itot = totalCurrent(net, V)
  const Ptot = totalPower(net, V)
  const setR = (i: number, v: number) => setOhms(ohms.map((o, j) => (j === i ? v : o)))

  const [extra, setExtra] = useState(60)
  const base = parallel(R('A', 20), R('B', 30))
  const withExtra = parallel(R('A', 20), R('B', 30), R('C', extra))

  return (
    <ModuleShell meta={meta}>
      <Section title="Three quantities and one law">
        <Prose>
          <p>
            An electric circuit is a loop that lets charge flow. Three quantities describe it:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Voltage V</strong> (volts): the “push” per unit of charge the battery gives, or the energy lost per unit of charge by a component.
            </li>
            <li>
              <strong>Current I</strong> (amperes): how much charge flows past a point each second.
            </li>
            <li>
              <strong>Resistance R</strong> (ohms, Ω): how strongly a component opposes the current.
            </li>
          </ul>
          <p>
            They are linked by <strong>Ohm’s law</strong>: <code>V = IR</code>. For the same voltage, more resistance means less current. The power turned into heat or light is <code>P = VI = I²R = V²/R</code>, in watts.
          </p>
          <p>
            Think of water: voltage is the pressure difference, current is the flow rate, and resistance is a narrow pipe. In a circuit, <strong>current is the same everywhere along a single path</strong> (charge is not used up), and <strong>voltage divides</strong> among components in the path.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: series, parallel and mixed">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Circuit type">
          {(['series', 'parallel', 'mixed'] as Kind[]).map((k) => (
            <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)} className={`${btnSecondary} ${k === kind ? '!border-brand !bg-brand-soft' : ''}`}>
              {k === 'series' ? 'Three in series' : k === 'parallel' ? 'Three in parallel' : 'Mixed'}
            </button>
          ))}
        </div>
        <p className="mb-3 text-sm text-soft">{NOTES[kind]}</p>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Battery (V)" value={V} min={1} max={24} onChange={setV} />
            {ohms.map((o, i) => (
              <Slider key={i} label={`R${i + 1} (Ω)`} value={o} min={5} max={100} step={5} onChange={(v) => setR(i, v)} width="w-40" />
            ))}
          </div>
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-[minmax(0,400px)_1fr]">
            <Diagram kind={kind} V={V} />
            <div>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line-strong text-left text-ink">
                    <th className="py-1.5 pr-3">Resistor</th>
                    <th className="py-1.5 pr-3">R (Ω)</th>
                    <th className="py-1.5 pr-3">Voltage (V)</th>
                    <th className="py-1.5 pr-3">Current (A)</th>
                    <th className="py-1.5">Power (W)</th>
                  </tr>
                </thead>
                <tbody>
                  {res.map((x) => (
                    <tr key={x.id} className="border-b border-line text-soft tabular-nums">
                      <td className="py-1.5 pr-3 text-ink">{x.id}</td>
                      <td className="py-1.5 pr-3">{x.ohms}</td>
                      <td className="py-1.5 pr-3">{fmt(x.voltage, 4)}</td>
                      <td className="py-1.5 pr-3">{fmt(x.current, 4)}</td>
                      <td className="py-1.5">{fmt(x.power, 4)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-sm text-soft tabular-nums">
                Whole circuit: R<sub>eq</sub> = <strong className="text-ink">{fmt(Req, 4)} Ω</strong>, total current = V/R<sub>eq</sub> = <strong className="text-ink">{fmt(Itot, 4)} A</strong>, power = {fmt(Ptot, 4)} W.
              </p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Equivalent resistance">
        <Prose>
          <p>
            Replace any group of resistors by one “equivalent” resistor that draws the same current at the same voltage.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>
              <strong>Series:</strong> add them. <code>R<sub>eq</sub> = R₁ + R₂ + R₃</code>. The current must pass through every one, so the difficulty adds up.
            </li>
            <li>
              <strong>Parallel:</strong> add the <em>reciprocals</em>. <code>1/R<sub>eq</sub> = 1/R₁ + 1/R₂ + 1/R₃</code>. Each extra branch is another path for current, so the total resistance goes <em>down</em>, and is always smaller than the smallest branch. For two resistors: <code>R<sub>eq</sub> = R₁R₂/(R₁ + R₂)</code>.
            </li>
          </ul>
          {kind === 'series' && (
            <p className="text-ink">Here: {ohms[0]} + {ohms[1]} + {ohms[2]} = {fmt(Req, 4)} Ω.</p>
          )}
          {kind === 'parallel' && (
            <p className="text-ink">Here: 1/R<sub>eq</sub> = 1/{ohms[0]} + 1/{ohms[1]} + 1/{ohms[2]} = {fmt(1 / Req, 4)} S, so R<sub>eq</sub> = {fmt(Req, 4)} Ω (smaller than {Math.min(...ohms)} Ω).</p>
          )}
          {kind === 'mixed' && (
            <p className="text-ink">Here: R2 ∥ R3 = {fmt((ohms[1] * ohms[2]) / (ohms[1] + ohms[2]), 4)} Ω, then add R1: {ohms[0]} + {fmt((ohms[1] * ohms[2]) / (ohms[1] + ohms[2]), 4)} = {fmt(Req, 4)} Ω.</p>
          )}
        </Prose>
        <Card className="mt-3">
          <h3 className="text-sm font-semibold text-ink">Add a third branch in parallel</h3>
          <p className="mt-1 text-sm text-soft">Two resistors, 20 Ω and 30 Ω, are in parallel. Add a third branch:</p>
          <div className="mt-2">
            <Slider label="Extra branch (Ω)" value={extra} min={5} max={200} step={5} onChange={setExtra} />
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft">
            Before: {fmt(resistance(base), 4)} Ω. After: <strong className="text-ink">{fmt(resistance(withExtra), 4)} Ω</strong>. The resistance always drops, even for a huge extra resistor, because there is one more path.
          </p>
        </Card>
      </Section>

      <Section title="The two conservation rules (Kirchhoff)">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Current rule (junctions)">
            <p>Charge is not created or lost, so the current into a junction equals the current out. In the parallel circuit, the three branch currents add to the total: {fmt(totalCurrent(parallel(R('R1', ohms[0]), R('R2', ohms[1]), R('R3', ohms[2])), V), 4)} A = the sum of the three branch currents.</p>
          </Note>
          <Note title="Voltage rule (loops)">
            <p>Going around any loop, the voltage gained from the battery equals the voltage lost across the components. In the series circuit the three voltage drops add up to the battery voltage {V} V. Energy is conserved: the battery’s power {fmt(Ptot, 4)} W equals the total heat {fmt(res.reduce((s, x) => s + x.power, 0), 4)} W.</p>
          </Note>
        </div>
        <div className="mt-4 space-y-3">
          <Note title="Worked example" tone="example">
            <p>
              A 12 V battery is connected to 10 Ω in series with the parallel pair 20 Ω and 30 Ω. The pair is 12 Ω, so R<sub>eq</sub> = 22 Ω and I = 12/22 = 0.545 A through R1. R1 has V = 0.545 × 10 = 5.45 V, leaving 6.55 V across the parallel pair. Then I₂ = 6.55/20 = 0.327 A and I₃ = 6.55/30 = 0.218 A, which add to 0.545 A ✓.
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>
              Adding resistances in parallel as if they were in series. Using the battery voltage for a resistor that is only part of the circuit (in series, voltage is shared). Saying current is “used up” by a resistor (it is the same on both sides; the <em>energy</em> per charge is what drops). Forgetting to take the reciprocal at the end of the parallel formula.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Resistors of 6 Ω and 3 Ω are in parallel. What is the equivalent resistance (Ω)?</>}
            answer={2}
            hint="R = R₁R₂/(R₁ + R₂)."
            explain={<>6 × 3 / (6 + 3) = 18/9 = 2 Ω. It is less than the smallest resistor, as always for parallel.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A 9 V battery is connected across a 45 Ω resistor. What current flows (A)?</>}
            answer={0.2}
            tolerance={0.005}
            hint="Ohm’s law: I = V/R."
            explain={<>I = 9/45 = 0.2 A.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Two identical bulbs are connected in series to a battery. One bulb is removed (the circuit is broken). The other bulb…</>}
            options={['Gets brighter', 'Goes out', 'Stays the same', 'Gets dimmer but stays lit']}
            answer={1}
            hint="In series there is only one path for current."
            explain={<>A single path means that breaking it anywhere stops the current everywhere. In a parallel circuit the other bulb would stay lit.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>A 12 V battery is connected across two resistors in parallel. Which statement is true?</>}
            options={['The same current flows through both', 'Each resistor has 12 V across it', 'The voltages add to 12 V', 'The smaller resistor carries less current']}
            answer={1}
            hint="Both branches connect to the same two points."
            explain={<>Parallel branches connect the same two points, so each has the full battery voltage. The currents differ: the smaller resistor carries more current (I = V/R).</>}
          />
          <NumberQuestion
            number={5}
            prompt={<>A 12 V battery drives 10 Ω and 20 Ω resistors in series. What is the voltage across the 20 Ω resistor (V)?</>}
            answer={8}
            hint="Find the current first: I = V/(R₁ + R₂)."
            explain={<>I = 12/30 = 0.4 A. Voltage across 20 Ω = 0.4 × 20 = 8 V (and 4 V across the 10 Ω, adding to 12 V).</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
