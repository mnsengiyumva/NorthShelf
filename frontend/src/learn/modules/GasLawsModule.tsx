import { useMemo, useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { combinedV2, molarVolume, partialPressures, pressure, R, STP, toKelvin } from '../engines/gases'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('gas-laws')!

function Particles({ n, T, V }: { n: number; T: number; V: number }) {
  const count = Math.round(n * 40)
  const w = 100 + (V / 50) * 200 // container width reflects volume
  const pts = useMemo(() => {
    let seed = 7
    const r = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    return Array.from({ length: 200 }, () => [r(), r(), r() * 6.28])
  }, [])
  const len = 3 + (T / 800) * 14 // longer trails = faster molecules
  return (
    <svg viewBox="0 0 340 200" className="h-auto w-full" role="img" aria-label={`Container of gas: ${count} particles`}>
      <rect x="20" y="20" width={w} height="160" className="fill-surface stroke-ink" strokeWidth="3" />
      {pts.slice(0, count).map(([x, y, a], i) => (
        <g key={i}>
          <line x1={20 + x * w} y1={20 + y * 160} x2={20 + x * w - Math.cos(a) * len} y2={20 + y * 160 - Math.sin(a) * len} strokeWidth="1.5" className="stroke-muted" />
          <circle cx={20 + x * w} cy={20 + y * 160} r="3.2" className="fill-brand" />
        </g>
      ))}
    </svg>
  )
}

export default function GasLawsModule() {
  const [n, setN] = useState(1)
  const [tc, setTc] = useState(27)
  const [V, setV] = useState(24.5)
  const T = toKelvin(tc)
  const P = pressure(n, V, T)

  // combined gas problem
  const [P1, setP1] = useState(100)
  const [V1, setV1] = useState(10)
  const [t1, setT1] = useState(20)
  const [P2, setP2] = useState(200)
  const [t2, setT2] = useState(100)
  const V2 = combinedV2(P1, V1, toKelvin(t1), P2, toKelvin(t2))

  // Dalton
  const [fN, setFN] = useState(78)
  const [fO, setFO] = useState(21)
  const [Ptot, setPtot] = useState(101.3)
  const fAr = Math.max(0, 100 - fN - fO)
  const pp = partialPressures([fN, fO, fAr], Ptot)

  return (
    <ModuleShell meta={meta}>
      <Section title="What a gas is, and why it has pressure">
        <Prose>
          <p>
            In a gas the particles are far apart and move quickly in straight lines, colliding with each other and with the walls of their container. <strong>Pressure</strong> is the force of these collisions on the walls, per unit area. More collisions or harder collisions mean higher pressure. Four things describe a gas sample:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Pressure P</strong> (kPa; 101.325 kPa = 1 atm)</li>
            <li><strong>Volume V</strong> (litres)</li>
            <li><strong>Amount n</strong> (moles)</li>
            <li><strong>Temperature T</strong> (kelvin, always)</li>
          </ul>
          <p>
            For an ideal gas they are tied together by one equation: <strong>PV = nRT</strong>, where R = 8.314 L·kPa/(mol·K). Every “gas law” you have met is this equation with some quantities held fixed.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: change the gas">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Amount n (mol)" value={n} min={0.25} max={4} step={0.25} onChange={setN} />
            <Slider label="Temperature (°C)" value={tc} min={-100} max={500} step={5} onChange={setTc} />
            <Slider label="Volume (L)" value={V} min={2} max={50} step={0.5} onChange={setV} />
          </div>
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-2">
            <Particles n={n} T={T} V={V} />
            <div className="text-soft">
              <p className="tabular-nums" aria-live="polite">
                T = {tc} + 273.15 = <strong className="text-ink">{fmt(T, 5)} K</strong>
              </p>
              <p className="mt-1 tabular-nums">
                P = nRT / V = {n} × {fmt(R, 4)} × {fmt(T, 5)} / {V} = <strong className="text-ink">{fmt(P, 4)} kPa</strong> ({fmt(P / 101.325, 3)} atm)
              </p>
              <p className="mt-3 text-sm">
                Try: halve the volume (pressure doubles); double the kelvin temperature (pressure doubles); add more gas (more collisions). The trails show speed: hotter gas moves faster.
              </p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="The three classic laws are one law">
        <div className="grid gap-4 md:grid-cols-3">
          <Note title="Boyle: P ∝ 1/V (T, n fixed)">
            <p>Squeeze the same gas into half the space and its particles hit the walls twice as often: pressure doubles. P₁V₁ = P₂V₂.</p>
          </Note>
          <Note title="Charles: V ∝ T (P, n fixed)">
            <p>Hotter gas pushes harder, so at constant pressure it expands in proportion to the kelvin temperature. V₁/T₁ = V₂/T₂.</p>
          </Note>
          <Note title="Gay-Lussac: P ∝ T (V, n fixed)">
            <p>In a rigid container, hotter particles hit harder and more often. P₁/T₁ = P₂/T₂. This is why a sealed can must not be heated.</p>
          </Note>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="mb-1 text-sm font-semibold text-ink">Boyle: pressure against volume (n = {n}, T = {fmt(T, 5)} K)</h3>
            <Plot xDomain={[0, 50]} yDomain={[0, Math.min(2000, pressure(n, 2, T) * 1.1)]} height={230} label="Pressure against volume: a hyperbola">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((v) => pressure(n, v, T), x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <circle cx={sx(V)} cy={sy(Math.min(P, y1))} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
            <p className="mt-1 text-xs text-muted">A hyperbola: as V shrinks, P climbs steeply.</p>
          </Card>
          <Card>
            <h3 className="mb-1 text-sm font-semibold text-ink">Charles: volume against temperature (n = {n}, P = {fmt(P, 4)} kPa)</h3>
            <Plot xDomain={[-300, 500]} yDomain={[0, (n * R * 773.15) / P * 1.05]} height={230} label="Volume against Celsius temperature: a straight line reaching zero at absolute zero">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((c) => (n * R * toKelvin(c)) / P, x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <line x1={sx(-273.15)} x2={sx(-273.15)} y1={sy(y0)} y2={sy(y1)} strokeDasharray="4 4" className="stroke-warn" />
                  <circle cx={sx(tc)} cy={sy((n * R * T) / P)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
            <p className="mt-1 text-xs text-muted">The line hits V = 0 at −273.15 °C: absolute zero, the zero of the kelvin scale. (Real gases liquefy first.)</p>
          </Card>
        </div>
        <div className="mt-4 space-y-3">
          <Note title="Why temperature must be in kelvin" tone="warn">
            <p>
              Pressure and volume are proportional to the <em>kelvin</em> temperature, which starts at true zero (no motion). 0 °C is not “no temperature”: it is 273.15 K. Going from 20 °C to 40 °C does <em>not</em> double the pressure: it goes from 293.15 K to 313.15 K, an increase of only 6.8%. Always add 273.15 before using any gas law.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="The combined gas law">
        <Prose>
          <p>
            When a fixed amount of gas changes in more than one way at once, use <code>P₁V₁/T₁ = P₂V₂/T₂</code> (kelvin). The units of pressure and volume cancel in the ratios, so you can use any units as long as you are consistent.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="P₁ (kPa)" value={P1} min={50} max={400} step={10} onChange={setP1} width="w-36" />
            <Slider label="V₁ (L)" value={V1} min={1} max={30} onChange={setV1} width="w-36" />
            <Slider label="T₁ (°C)" value={t1} min={-50} max={300} step={5} onChange={setT1} width="w-36" />
            <Slider label="P₂ (kPa)" value={P2} min={50} max={400} step={10} onChange={setP2} width="w-36" />
            <Slider label="T₂ (°C)" value={t2} min={-50} max={300} step={5} onChange={setT2} width="w-36" />
          </div>
          <p className="mt-3 text-sm tabular-nums text-soft">
            V₂ = P₁V₁T₂ / (T₁P₂) = {P1} × {V1} × {fmt(toKelvin(t2), 5)} / ({fmt(toKelvin(t1), 5)} × {P2}) = <strong className="text-ink">{fmt(V2, 4)} L</strong>
          </p>
        </Card>
      </Section>

      <Section title="Molar volume and mixtures">
        <Prose>
          <p>
            Rearranging the ideal gas law, V/n = RT/P is the same for every ideal gas at the same T and P (Avogadro’s principle). At 0 °C and 1 atm (101.325 kPa) it is <strong>{fmt(molarVolume(STP.P, STP.T), 5)} L/mol</strong>, so a mole of any gas fills about 22.4 L there.
          </p>
          <p>
            In a <strong>mixture</strong>, each gas behaves as if it were alone in the container. Dalton’s law: the total pressure is the sum of the <strong>partial pressures</strong>, and each partial pressure is the mole fraction times the total: <code>P<sub>i</sub> = x<sub>i</sub> P<sub>total</sub></code>.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="% nitrogen" value={fN} min={0} max={100 - fO} onChange={setFN} width="w-36" />
            <Slider label="% oxygen" value={fO} min={0} max={100 - fN} onChange={setFO} width="w-36" />
            <Slider label="Total pressure (kPa)" value={Ptot} min={20} max={300} step={0.5} onChange={setPtot} width="w-44" />
          </div>
          <p className="mt-3 text-sm tabular-nums text-soft">
            N₂: {fmt(pp[0], 4)} kPa · O₂: {fmt(pp[1], 4)} kPa · other (Ar): {fmt(pp[2], 4)} kPa. Sum = {fmt(pp[0] + pp[1] + pp[2], 4)} kPa = total ✓. (For gases, % by moles equals % by volume.)
          </p>
        </Card>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A gas at 100 kPa in 6.0 L is squeezed (same temperature) to 2.0 L. What is the new pressure (kPa)?</>}
            answer={300}
            hint="Boyle’s law: P₁V₁ = P₂V₂."
            explain={<>P₂ = 100 × 6.0 / 2.0 = 300 kPa. One third of the volume means three times the pressure.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A balloon of 2.0 L at 27 °C is heated to 127 °C at constant pressure. What is its new volume (L, one decimal)?</>}
            answer={2.7}
            tolerance={0.05}
            hint="Convert to kelvin first: 300 K and 400 K. V₂ = V₁T₂/T₁."
            explain={<>V₂ = 2.0 × 400/300 = 2.67 ≈ 2.7 L. If you wrongly used Celsius you would get 2.0 × 127/27 = 9.4 L.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>A sealed rigid tank of gas is heated from 300 K to 600 K. The pressure…</>}
            options={['Doubles', 'Halves', 'Stays the same', 'Increases by a factor of four']}
            answer={0}
            hint="Fixed volume and amount: pressure is proportional to the kelvin temperature."
            explain={<>P/T is constant (Gay-Lussac), so doubling the kelvin temperature doubles the pressure.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>How many moles of gas are in 11.2 L at STP (0 °C, 101.325 kPa)? (Use 22.4 L/mol.)</>}
            answer={0.5}
            tolerance={0.01}
            hint="Moles = volume ÷ molar volume."
            explain={<>11.2 L ÷ 22.4 L/mol = 0.50 mol.</>}
          />
          <NumberQuestion
            number={5}
            prompt={<>A mixture contains 2 mol of N₂ and 3 mol of O₂ at a total pressure of 100 kPa. What is the partial pressure of O₂ (kPa)?</>}
            answer={60}
            hint="Mole fraction of O₂ = 3/5."
            explain={<>P(O₂) = (3/5) × 100 = 60 kPa, and P(N₂) = 40 kPa. They add to 100.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
