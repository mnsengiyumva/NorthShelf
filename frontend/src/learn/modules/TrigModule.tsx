import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { evalFn, exactValue, isSpecial, quadrant, radianLabel, referenceAngle, signs, solveEquation, solveRight, SPECIAL_ANGLES, toRad, type Fn } from '../engines/trig'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('trig-unit-circle')!

const R = 130
const C = 170

export default function TrigModule() {
  const [deg, setDeg] = useState(30)
  const rad = toRad(deg)
  const cx = C + R * Math.cos(rad)
  const cy = C - R * Math.sin(rad)
  const ref = referenceAngle(deg)
  const q = quadrant(deg)
  const sg = signs(deg)
  const sinV = Math.sin(rad)
  const cosV = Math.cos(rad)
  const tanV = evalFn('tan', deg)

  const arc = (r: number, a1: number, a2: number) => {
    const p = (a: number) => [C + r * Math.cos(toRad(a)), C - r * Math.sin(toRad(a))]
    const [x1, y1] = p(a1)
    const [x2, y2] = p(a2)
    return `M${x1} ${y1} A${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} 0 ${x2} ${y2}`
  }

  // equation solver
  const [fn, setFn] = useState<Fn>('sin')
  const [k, setK] = useState(0.5)
  const sols = solveEquation(fn, k)

  // right triangle
  const [ang, setAng] = useState(35)
  const [hyp, setHyp] = useState(10)
  const tri = solveRight(ang, 'hyp', hyp)

  const ex = (f: Fn) => (isSpecial(deg) ? exactValue(f, deg) : null)
  const f3 = (v: number) => (Number.isFinite(v) ? v.toFixed(3) : 'undefined')

  return (
    <ModuleShell meta={meta}>
      <Section title="Start with a circle">
        <Prose>
          <p>
            The <strong>unit circle</strong> has radius 1 and is centred at the origin. Pick an angle θ measured counter-clockwise from the positive x-axis; the arm of that angle hits the circle at one point. The big idea of trigonometry is this:
          </p>
          <p className="text-lg font-semibold text-ink">that point is (cos θ, sin θ).</p>
          <p>
            So <strong>cosine is the x-coordinate</strong> and <strong>sine is the y-coordinate</strong>. Tangent is sin θ ÷ cos θ, the slope of the arm. The triangle rules you learned with SOH-CAH-TOA are this same picture, with a triangle whose hypotenuse is 1.
          </p>
        </Prose>
      </Section>

      <Section title="Move the angle">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,360px)_1fr]">
          <Card>
            <svg viewBox="0 0 340 340" className="h-auto w-full select-none" role="img" aria-label={`Unit circle with angle ${deg} degrees: cosine ${f3(cosV)}, sine ${f3(sinV)}`}>
              <line x1="10" x2="330" y1={C} y2={C} className="stroke-line-strong" />
              <line x1={C} x2={C} y1="10" y2="330" className="stroke-line-strong" />
              <circle cx={C} cy={C} r={R} fill="none" strokeWidth="2" className="stroke-muted" />
              {/* reference-angle wedge */}
              {deg % 90 !== 0 && (
                <path d={`M${C} ${C} L${cx} ${cy} L${cx} ${C} Z`} className="fill-brand-soft" opacity="0.8" />
              )}
              <line x1={C} y1={C} x2={cx} y2={cy} strokeWidth="2.5" className="stroke-brand" />
              <line x1={cx} y1={C} x2={cx} y2={cy} strokeWidth="3" className="stroke-warn" />
              <line x1={C} y1={C} x2={cx} y2={C} strokeWidth="3" className="stroke-ink" />
              {deg > 0 && <path d={arc(24, 0, deg)} fill="none" strokeWidth="2" className="stroke-brand" />}
              <circle cx={cx} cy={cy} r="6.5" className="fill-brand stroke-surface" strokeWidth="2" />
              <text x="322" y={C - 6} fontSize="11" textAnchor="end" className="fill-muted">0°</text>
              <text x={C + 6} y="20" fontSize="11" className="fill-muted">90°</text>
              <text x="18" y={C - 6} fontSize="11" className="fill-muted">180°</text>
              <text x={C + 6} y="328" fontSize="11" className="fill-muted">270°</text>
            </svg>
            <p className="mt-1 text-xs text-muted">Amber: sin θ (vertical). Black: cos θ (horizontal). Shaded: the reference triangle.</p>
          </Card>
          <div className="space-y-4">
            <Card>
              <Slider label="Angle θ (degrees)" value={deg} min={0} max={360} onChange={setDeg} width="w-full max-w-md" />
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Special angles">
                {SPECIAL_ANGLES.map((a) => (
                  <button key={a} type="button" className={`${btnSecondary} !px-2.5 !py-1 !text-xs ${a === deg ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setDeg(a)}>
                    {a}°
                  </button>
                ))}
              </div>
            </Card>
            <Card>
              <table className="w-full border-collapse text-sm">
                <tbody>
                  <tr className="border-b border-line text-soft">
                    <td className="py-1.5 pr-3">Angle</td>
                    <td className="py-1.5 text-ink tabular-nums">{deg}° = {isSpecial(deg) ? radianLabel(deg) : (rad).toFixed(3)} radians</td>
                  </tr>
                  <tr className="border-b border-line text-soft">
                    <td className="py-1.5 pr-3">Quadrant</td>
                    <td className="py-1.5 text-ink">{q === 'axis' ? 'On an axis' : `Quadrant ${q}`} (sin {sg.sin > 0 ? '+' : sg.sin < 0 ? '−' : '0'}, cos {sg.cos > 0 ? '+' : sg.cos < 0 ? '−' : '0'})</td>
                  </tr>
                  <tr className="border-b border-line text-soft">
                    <td className="py-1.5 pr-3">Reference angle</td>
                    <td className="py-1.5 text-ink tabular-nums">{ref}°</td>
                  </tr>
                  {(['cos', 'sin', 'tan'] as Fn[]).map((f) => (
                    <tr key={f} className="border-b border-line text-soft">
                      <td className="py-1.5 pr-3">{f} θ</td>
                      <td className="py-1.5 text-ink tabular-nums">
                        {f3(f === 'cos' ? cosV : f === 'sin' ? sinV : tanV)}
                        {ex(f) && <span className="ml-2 text-brand">= {ex(f)}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-xs text-muted">
                Point on the circle: ({f3(cosV)}, {f3(sinV)}). Check: cos² + sin² = {(cosV * cosV + sinV * sinV).toFixed(3)}.
              </p>
            </Card>
          </div>
        </div>
        <div className="mt-4">
          <Note title="Why sin² θ + cos² θ = 1">
            <p>
              The point (cos θ, sin θ) is on a circle of radius 1, and every point (x, y) on that circle satisfies x² + y² = 1 (Pythagoras). So <code>cos² θ + sin² θ = 1</code> for every angle. If you know one of them, you can always find the other up to a sign, and the quadrant tells you the sign.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Signs by quadrant and the reference angle">
        <Prose>
          <p>
            In quadrant I both coordinates are positive. In II, x is negative and y is positive; in III both are negative; in IV x is positive and y is negative. Because sin is y and cos is x:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>Quadrant I: <strong>A</strong>ll are positive.</li>
            <li>Quadrant II: only <strong>S</strong>ine is positive.</li>
            <li>Quadrant III: only <strong>T</strong>angent is positive (sin and cos are both negative, so their ratio is positive).</li>
            <li>Quadrant IV: only <strong>C</strong>osine is positive.</li>
          </ul>
          <p>
            That is the memory aid “<em>All Students Take Calculus</em>”. The <strong>reference angle</strong> is the acute angle between the arm and the x-axis (shaded above). The size of sin, cos and tan depends only on the reference angle; the quadrant supplies the sign. So <code>sin 150° = +sin 30°</code> and <code>cos 150° = −cos 30°</code>.
          </p>
        </Prose>
      </Section>

      <Section title="The special angles, from two triangles">
        <Prose>
          <p>
            You can rebuild every exact value from two triangles. A <strong>45–45–90</strong> triangle with legs 1 has hypotenuse √2, so sin 45° = cos 45° = 1/√2 = √2/2. Cut an equilateral triangle of side 2 in half to get a <strong>30–60–90</strong> triangle with sides 1, √3, 2: sin 30° = 1/2, cos 30° = √3/2, sin 60° = √3/2, cos 60° = 1/2. Reference angles and signs give the rest.
          </p>
        </Prose>
        <Card className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-sm">
            <thead>
              <tr className="border-b border-line-strong text-left text-ink">
                <th className="py-1.5 pr-4">θ</th>
                <th className="py-1.5 pr-4">radians</th>
                <th className="py-1.5 pr-4">cos θ</th>
                <th className="py-1.5 pr-4">sin θ</th>
                <th className="py-1.5">tan θ</th>
              </tr>
            </thead>
            <tbody>
              {SPECIAL_ANGLES.map((a) => (
                <tr key={a} className={`border-b border-line text-soft ${a === deg ? 'bg-brand-soft' : ''}`}>
                  <td className="py-1.5 pr-4 tabular-nums text-ink">{a}°</td>
                  <td className="py-1.5 pr-4 tabular-nums">{radianLabel(a)}</td>
                  <td className="py-1.5 pr-4 tabular-nums">{exactValue('cos', a)}</td>
                  <td className="py-1.5 pr-4 tabular-nums">{exactValue('sin', a)}</td>
                  <td className="py-1.5 tabular-nums">{exactValue('tan', a)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </Section>

      <Section title="Right triangles: SOH-CAH-TOA">
        <Prose>
          <p>
            For an acute angle in a right triangle: <strong>sin = opposite ÷ hypotenuse</strong>, <strong>cos = adjacent ÷ hypotenuse</strong>, <strong>tan = opposite ÷ adjacent</strong>. “Opposite” is the side across from the angle, “adjacent” is the leg touching the angle, and the hypotenuse is the longest side. The unit circle is the same idea with hypotenuse 1.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Angle (degrees)" value={ang} min={5} max={85} onChange={setAng} />
            <Slider label="Hypotenuse" value={hyp} min={2} max={20} onChange={setHyp} />
          </div>
          <div className="mt-3 grid items-center gap-4 sm:grid-cols-[220px_1fr]">
            <svg viewBox="0 0 220 150" className="w-full" role="img" aria-label="Right triangle">
              {(() => {
                const s = 190 / hyp
                const adj = tri.adj * s
                const opp = tri.opp * s
                const x0 = 15
                const y0 = 135
                return (
                  <>
                    <polygon points={`${x0},${y0} ${x0 + adj},${y0} ${x0 + adj},${y0 - opp}`} className="fill-brand-soft stroke-brand" strokeWidth="2" />
                    <text x={x0 + adj / 2} y={y0 + 12} fontSize="10" textAnchor="middle" className="fill-ink">adjacent</text>
                    <text x={x0 + adj + 3} y={y0 - opp / 2} fontSize="10" className="fill-ink">opp</text>
                    <text x={x0 + adj / 2 - 10} y={y0 - opp / 2 - 4} fontSize="10" className="fill-ink">hyp</text>
                    <text x={x0 + 22} y={y0 - 3} fontSize="10" className="fill-brand">{ang}°</text>
                  </>
                )
              })()}
            </svg>
            <div className="text-sm text-soft">
              <p>opposite = hyp × sin {ang}° = {hyp} × {Math.sin(toRad(ang)).toFixed(4)} = <strong className="text-ink">{tri.opp.toFixed(3)}</strong></p>
              <p className="mt-1">adjacent = hyp × cos {ang}° = {hyp} × {Math.cos(toRad(ang)).toFixed(4)} = <strong className="text-ink">{tri.adj.toFixed(3)}</strong></p>
              <p className="mt-1">Check: opp² + adj² = {(tri.opp ** 2 + tri.adj ** 2).toFixed(3)} and hyp² = {(hyp * hyp).toFixed(3)}.</p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Solving equations like sin θ = 0.5">
        <Prose>
          <p>
            Graph the function for one full turn and draw the horizontal line at the value you want. Every place the line meets the curve is a solution. A calculator’s inverse key gives only <em>one</em> of them (the reference angle); the graph and the quadrant rules find the others.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div className="flex gap-2" role="group" aria-label="Function">
              {(['sin', 'cos', 'tan'] as Fn[]).map((f) => (
                <button key={f} type="button" aria-pressed={f === fn} onClick={() => setFn(f)} className={`${btnSecondary} ${f === fn ? '!border-brand !bg-brand-soft' : ''}`}>
                  {f} θ = k
                </button>
              ))}
            </div>
            <Slider label="k" value={k} min={fn === 'tan' ? -3 : -1.2} max={fn === 'tan' ? 3 : 1.2} step={0.05} onChange={setK} format={(v) => v.toFixed(2)} />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 360]} yDomain={fn === 'tan' ? [-4, 4] : [-1.5, 1.5]} label={`Graph of ${fn} θ with the line y = ${k}`}>
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((x) => evalFn(fn, x), x0, x1, y0, y1, sx, sy, 1440)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <line x1={sx(x0)} x2={sx(x1)} y1={sy(k)} y2={sy(k)} strokeDasharray="5 4" strokeWidth="1.5" className="stroke-warn" />
                  {sols.map((s) => (
                    <circle key={s} cx={sx(s)} cy={sy(k)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                  ))}
                </>
              )}
            </Plot>
          </div>
          <p className="mt-2 text-sm text-ink" aria-live="polite">
            {sols.length === 0 ? `No solutions: ${fn} θ never reaches ${k.toFixed(2)}.` : `θ = ${sols.map((s) => `${+s.toFixed(2)}°`).join(' and ')} (for 0° ≤ θ < 360°).`}
          </p>
          <p className="mt-1 text-xs text-muted">Add or subtract 360° (or 2π radians) to get every other solution, because the functions repeat.</p>
        </Card>
        <div className="mt-4 space-y-3">
          <Note title="Worked example" tone="example">
            <p>
              Solve <code>2 sin θ − 1 = 0</code> for 0° ≤ θ &lt; 360°. Isolate: sin θ = 1/2. The reference angle is 30°. Sine is positive in quadrants I and II, so θ = 30° and θ = 180° − 30° = 150°.
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>
              Giving only the calculator’s answer. Mixing degrees and radians (check the calculator mode). Forgetting that tan is undefined at 90° and 270°. Treating sin²θ as sin(θ²): it means (sin θ)².
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>What is cos 120°, exactly?</>}
            options={['1/2', '−1/2', '√3/2', '−√3/2']}
            answer={1}
            hint="Find the reference angle, then decide the sign: cos is x, and 120° is in quadrant II."
            explain={<>The reference angle is 180° − 120° = 60°, and cos 60° = 1/2. In quadrant II the x-coordinate is negative, so cos 120° = −1/2.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>Which angles between 0° and 360° satisfy <code>sin θ = 0.5</code>?</>}
            options={['30° only', '30° and 150°', '30° and 210°', '60° and 120°']}
            answer={1}
            hint="Sine is positive in two quadrants."
            explain={<>sin 30° = 0.5 (quadrant I). Sine is also positive in quadrant II, with the same reference angle: 180° − 30° = 150°.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>In which quadrant is sin θ positive and cos θ negative?</>}
            options={['I', 'II', 'III', 'IV']}
            answer={1}
            hint="Sine is the y-coordinate and cosine is the x-coordinate."
            explain={<>Positive y and negative x means the upper-left quadrant: quadrant II.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>A ramp makes a 35° angle with the ground and is 10 m long. How high does it rise (to 1 decimal place)?</>}
            answer={5.7}
            tolerance={0.06}
            hint="The height is opposite the angle, the ramp is the hypotenuse: sin 35° = height / 10."
            explain={<>height = 10 × sin 35° = 10 × 0.5736 ≈ 5.7 m.</>}
          />
          <NumberQuestion
            number={5}
            prompt={<>How many solutions does <code>cos θ = 0.2</code> have for 0° ≤ θ &lt; 360°?</>}
            answer={2}
            hint="Draw the horizontal line y = 0.2 across one cycle of cosine."
            explain={<>The line crosses the cosine curve twice in one cycle: once in quadrant I (θ ≈ 78.5°) and once in quadrant IV (θ ≈ 281.5°).</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
