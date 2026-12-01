import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import Stepper from '../components/Stepper'
import { apply, domainText, mapPoint, PARENTS, rangeText, stepsFor, type Tr } from '../engines/transformations'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('function-transformations')!
const ID: Tr = { a: 1, b: 1, h: 0, k: 0 }

const num = (v: number) => String(+v.toFixed(3))

export default function TransformationsModule() {
  const [pid, setPid] = useState('square')
  const parent = PARENTS.find((p) => p.id === pid)!
  const [t, setT] = useState<Tr>({ a: -2, b: 1, h: 3, k: 1 })
  const steps = stepsFor(t)
  const [stage, setStage] = useState(0)
  const stageIdx = Math.min(stage, steps.length)
  const shown = stageIdx === 0 ? ID : steps[stageIdx - 1].tr
  const gFull = apply(parent, t)
  const gNow = apply(parent, shown)
  const [x0, x1] = parent.domain
  const [y0, y1] = parent.yRange
  const set = (patch: Partial<Tr>) => {
    setT({ ...t, ...patch })
    setStage(0)
  }
  const bad = t.b === 0 || t.a === 0

  const hs = t.h === 0 ? '' : ` ${t.h > 0 ? '−' : '+'} ${Math.abs(t.h)}`
  const bs = t.b === -1 ? '−' : num(t.b)
  const inner = t.b === 1 ? (t.h === 0 ? 'x' : `(x${hs})`) : t.h === 0 ? `(${bs}x)` : `(${bs}(x${hs}))`
  const expr = `${t.a === 1 ? '' : t.a === -1 ? '−' : num(t.a)}${parent.label.replace('x', inner)}${t.k === 0 ? '' : t.k > 0 ? ` + ${t.k}` : ` − ${-t.k}`}`

  return (
    <ModuleShell meta={meta}>
      <Section title="The idea">
        <Prose>
          <p>
            You do not have to re-plot a function from scratch every time its formula changes a little. Most new graphs are a <strong>parent function</strong> (like x², |x|, √x) that has been moved, stretched, flipped or squashed. The general pattern is:
          </p>
          <p className="text-lg font-semibold text-ink">g(x) = a · f( b · (x − h) ) + k</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>k</strong>: moves the graph up (k &gt; 0) or down (k &lt; 0).
            </li>
            <li>
              <strong>h</strong>: moves it right (h &gt; 0) or left (h &lt; 0). Note the minus sign in <code>x − h</code>.
            </li>
            <li>
              <strong>a</strong>: stretches vertically by |a|. If a is negative it also reflects in the x-axis.
            </li>
            <li>
              <strong>b</strong>: compresses horizontally by a factor of |b|. If b is negative it also reflects in the y-axis.
            </li>
          </ul>
          <p>
            Two simple rules explain nearly everything: changes <em>outside</em> the function (a, k) act on the <strong>y-values</strong> exactly as written, and changes <em>inside</em> (b, h) act on the <strong>x-values</strong> in the <strong>opposite</strong> way.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Parent function">
          {PARENTS.map((p) => (
            <button key={p.id} type="button" onClick={() => { setPid(p.id); setStage(0) }} aria-pressed={p.id === pid} className={`${btnSecondary} ${p.id === pid ? '!border-brand !bg-brand-soft' : ''}`}>
              f(x) = {p.label}
            </button>
          ))}
        </div>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="a (vertical)" value={t.a} min={-4} max={4} step={0.5} onChange={(a) => set({ a })} />
            <Slider label="b (horizontal)" value={t.b} min={-4} max={4} step={0.5} onChange={(b) => set({ b })} />
            <Slider label="h (shift right)" value={t.h} min={-6} max={6} step={1} onChange={(h) => set({ h })} />
            <Slider label="k (shift up)" value={t.k} min={-6} max={6} step={1} onChange={(k) => set({ k })} />
          </div>
          <p className="mt-3 text-ink">
            g(x) = <span className="tabular-nums">{expr}</span>
          </p>
          {bad && <p className="mt-1 text-sm text-warn">a or b equal to 0 flattens the graph into a line, so pick a non-zero value.</p>}
        </Card>

        <Card className="mt-4">
          <Plot xDomain={[x0, x1]} yDomain={[y0, y1]} label={`Graph of ${parent.label} and its transformation`}>
            {({ sx, sy }) => (
              <>
                <path d={curvePath(parent.f, x0, x1, y0, y1, sx, sy, 700)} fill="none" strokeWidth="2" strokeDasharray="6 5" className="stroke-muted" />
                {!bad && <path d={curvePath(stageIdx === steps.length ? gFull : gNow, x0, x1, y0, y1, sx, sy, 700)} fill="none" strokeWidth="3" className="stroke-brand" />}
                {!bad &&
                  parent.points.map((p, i) => {
                    const [mx, my] = mapPoint(p, shown)
                    return (
                      <g key={i}>
                        <circle cx={sx(p[0])} cy={sy(p[1])} r="3.5" className="fill-muted" />
                        <circle cx={sx(mx)} cy={sy(my)} r="5" className="fill-warn stroke-surface" strokeWidth="1.5" />
                      </g>
                    )
                  })}
              </>
            )}
          </Plot>
          <p className="mt-2 text-xs text-muted">Dashed grey: the parent function. Solid blue: the graph after the steps shown. Grey dots are key points on the parent; amber dots are where they land.</p>
        </Card>
      </Section>

      <Section title="Do it one step at a time">
        <Prose>
          <p>
            The order that always works is: <strong>inside first (b, then h), then outside (a, then k)</strong>. Step through your transformation:
          </p>
        </Prose>
        <Card className="mt-3">
          {steps.length === 0 ? (
            <p className="text-sm text-soft">Your transformation is the identity: change a slider to see steps.</p>
          ) : (
            <>
              <Stepper index={stageIdx} last={steps.length} onChange={setStage} />
              <p className="mt-3 text-sm text-ink" aria-live="polite">
                {stageIdx === 0 ? 'Start with the parent function.' : <><strong>{steps[stageIdx - 1].title}.</strong> {steps[stageIdx - 1].text}</>}
              </p>
            </>
          )}
        </Card>
      </Section>

      <Section title="Where do the key points go?">
        <Prose>
          <p>
            Tracking a few key points is the fastest way to sketch a transformed graph. A parent point (x, y) moves to <strong>(x/b + h, a·y + k)</strong>: the x-coordinate is divided by b and shifted, the y-coordinate is multiplied by a and shifted.
          </p>
        </Prose>
        {!bad && (
          <Card className="mt-3">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-line-strong text-left text-ink">
                  <th className="py-1.5 pr-4">Parent point</th>
                  <th className="py-1.5 pr-4">x/b + h</th>
                  <th className="py-1.5 pr-4">a·y + k</th>
                  <th className="py-1.5">Image</th>
                </tr>
              </thead>
              <tbody>
                {parent.points.map(([x, y]) => {
                  const [mx, my] = mapPoint([x, y], t)
                  return (
                    <tr key={`${x},${y}`} className="border-b border-line text-soft">
                      <td className="py-1.5 pr-4 tabular-nums">({num(x)}, {num(y)})</td>
                      <td className="py-1.5 pr-4 tabular-nums">{num(x)}/{num(t.b)} + {num(t.h)}</td>
                      <td className="py-1.5 pr-4 tabular-nums">{num(t.a)}·{num(y)} + {num(t.k)}</td>
                      <td className="py-1.5 font-semibold tabular-nums text-ink">({num(mx)}, {num(my)})</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="mt-3 text-sm text-soft">
              Domain: <strong className="text-ink">{domainText(parent, t)}</strong>. Range: <strong className="text-ink">{rangeText(parent, t)}</strong>.
            </p>
          </Card>
        )}
      </Section>

      <Section title="Why the inside feels backwards">
        <Prose>
          <p>
            In <code>f(x − 3)</code> the function gets its input after 3 has been subtracted. To produce the same output as f(0) you must now put in x = 3. Every point arrives 3 units <em>later</em>, so the graph moves 3 to the <strong>right</strong>, even though there is a minus sign. Similarly <code>f(2x)</code> reaches every y-value when x is half as big: the graph is squeezed toward the y-axis by a factor of 2, not stretched.
          </p>
        </Prose>
        <div className="mt-4 space-y-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Shifting the wrong way for h. Treating <code>f(2x)</code> as a stretch (it is a compression). Applying a shift before a stretch when the formula is <code>a·f(b(x − h)) + k</code>: the vertical stretch multiplies the whole function, so a applies before k. If the formula is written <code>f(2x − 6)</code>, factor first: <code>f(2(x − 3))</code> shows a compression by 2 <em>and</em> a shift of 3 (not 6).
            </p>
          </Note>
          <Note title="Worked example" tone="example">
            <p>
              Graph <code>g(x) = −2(x − 3)² + 1</code> from <code>y = x²</code>. Here a = −2, h = 3, k = 1, b = 1. Take the point (2, 4): inside shift moves x to 5; outside a gives y = −2(4) = −8; then k gives −7. So (2, 4) → (5, −7). Check: g(5) = −2(5 − 3)² + 1 = −8 + 1 = −7 ✓.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>The graph of <code>y = (x + 4)²</code> is the graph of <code>y = x²</code> moved…</>}
            options={['4 units right', '4 units left', '4 units up', '4 units down']}
            answer={1}
            hint="Write x + 4 as x − h. What is h?"
            explain={<>x + 4 = x − (−4), so h = −4: the graph moves 4 units to the left. The vertex moves from (0, 0) to (−4, 0).</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>What does <code>y = f(2x)</code> do to the graph of f?</>}
            options={['Stretches it horizontally by 2', 'Compresses it horizontally by 2', 'Stretches it vertically by 2', 'Shifts it 2 units left']}
            answer={1}
            hint="You need only half the x to reach the same output."
            explain={<>The output f(2x) at x = 1 equals f(2): the graph reaches each value twice as soon, so every x-coordinate is halved. It is a horizontal compression by a factor of 2.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>The point (3, 9) is on <code>y = x²</code>. After the transformation <code>g(x) = 2f(x − 1) + 5</code>, what is the y-coordinate of its image?</>}
            answer={23}
            hint="Outside changes act on y: multiply by 2 then add 5."
            explain={<>y becomes 2·9 + 5 = 23. The x-coordinate becomes 3 + 1 = 4, so the image is (4, 23). Check: g(4) = 2(3)² + 5 = 23 ✓.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>For <code>g(x) = √(x + 7) − 2</code>, what is the smallest x for which g is defined?</>}
            answer={-7}
            hint="Inside the root must be 0 or more."
            explain={<>x + 7 ≥ 0 gives x ≥ −7. The graph starts at (−7, −2), the parent’s start (0, 0) moved 7 left and 2 down.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
