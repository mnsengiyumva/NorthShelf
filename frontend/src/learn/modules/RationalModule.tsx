import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { btnSecondary } from '../../ui'
import { analyse, evalRational, sidesAt, type Rational } from '../engines/rational'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('rational-functions')!

const PRESETS: { label: string; r: Rational }[] = [
  { label: 'Hole + asymptote', r: { a: 1, zeros: [1, 2], poles: [1, -3] } },
  { label: 'Two asymptotes', r: { a: 2, zeros: [1], poles: [-2, 3] } },
  { label: 'Oblique asymptote', r: { a: 1, zeros: [-1, 2], poles: [0] } },
  { label: 'Even-multiplicity pole', r: { a: 1, zeros: [], poles: [1, 1] } },
]

const show = (a: number, roots: number[]) => {
  const f = (r: number) => (r === 0 ? 'x' : r > 0 ? `(x − ${r})` : `(x + ${-r})`)
  return `${a !== 1 ? a : ''}${roots.length ? roots.map(f).join('') : ''}` || '1'
}

export default function RationalModule() {
  const [pi, setPi] = useState(0)
  const [r, setR] = useState<Rational>(PRESETS[0].r)
  const an = analyse(r)
  const [probe, setProbe] = useState(2.5)
  const yMax = 8

  return (
    <ModuleShell meta={meta}>
      <Section title="A rational function is a fraction of polynomials">
        <Prose>
          <p>
            A <strong>rational function</strong> is f(x) = p(x)/q(x). Its graph can do things polynomials never do: shoot off to infinity at a finite x, level off at a height, or have a single point missing. Three features tell you the whole story:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Zeros:</strong> where the numerator is 0 (and the denominator is not). The graph crosses or touches the x-axis.</li>
            <li><strong>Vertical asymptotes:</strong> where the denominator is 0 and the factor does <em>not</em> cancel. The function blows up.</li>
            <li><strong>Holes:</strong> where a factor cancels between top and bottom. The function is undefined at that single x, but the graph approaches a definite height there.</li>
          </ul>
          <p>
            The trick is to <strong>factor first and cancel common factors</strong> before deciding anything. A zero of the denominator that cancelled is a hole; one that remains is an asymptote.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: read a rational function">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Example">
          {PRESETS.map((p, i) => (
            <button key={p.label} type="button" aria-pressed={i === pi} className={`${btnSecondary} ${i === pi ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => { setPi(i); setR(p.r) }}>
              {p.label}
            </button>
          ))}
        </div>
        <Card>
          <p className="text-lg text-ink tabular-nums">
            f(x) = {show(r.a, r.zeros)} / {show(1, r.poles)}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Constant a" value={r.a} min={-3} max={3} step={0.5} onChange={(a) => setR({ ...r, a: a || 0.5 })} width="w-36" />
            <Slider label="Probe x" value={probe} min={-6} max={6} step={0.05} onChange={setProbe} width="w-48" format={(v) => v.toFixed(2)} />
          </div>
          <div className="mt-3">
            <Plot xDomain={[-6, 6]} yDomain={[-yMax, yMax]} height={320} label="Graph of the rational function with asymptotes and holes">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  {an.verticalAsymptotes.map((v) => <line key={v} x1={sx(v)} x2={sx(v)} y1={sy(y0)} y2={sy(y1)} strokeDasharray="5 4" className="stroke-warn" strokeWidth="1.5" />)}
                  {an.horizontal !== null && <line x1={sx(x0)} x2={sx(x1)} y1={sy(an.horizontal)} y2={sy(an.horizontal)} strokeDasharray="5 4" className="stroke-ok" strokeWidth="1.5" />}
                  {an.oblique && <path d={curvePath((x) => an.oblique!.slope * x + an.oblique!.intercept, x0, x1, y0, y1, sx, sy, 2)} strokeDasharray="5 4" fill="none" className="stroke-ok" strokeWidth="1.5" />}
                  <path d={curvePath((x) => evalRational(r, x), x0, x1, y0, y1, sx, sy, 1500)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  {an.holes.map((h) => <circle key={h.x} cx={sx(h.x)} cy={sy(h.y)} r="5" className="fill-surface stroke-brand" strokeWidth="2.5" />)}
                  {an.zeros.map((z) => <circle key={z} cx={sx(z)} cy={sy(0)} r="4.5" className="fill-ink" />)}
                  {Number.isFinite(evalRational(r, probe)) && Math.abs(evalRational(r, probe)) < yMax && <circle cx={sx(probe)} cy={sy(evalRational(r, probe))} r="6" className="fill-warn stroke-surface" strokeWidth="2" />}
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Orange dashed: vertical asymptotes. Green dashed: horizontal or oblique asymptote. Open circle: hole. Black dot: zero.</p>
          </div>
          <div className="mt-3 grid gap-2 text-sm text-soft sm:grid-cols-2">
            <p><strong className="text-ink">Zeros:</strong> {an.zeros.length ? an.zeros.join(', ') : 'none'}</p>
            <p><strong className="text-ink">Vertical asymptotes:</strong> {an.verticalAsymptotes.length ? an.verticalAsymptotes.map((v) => `x = ${v}`).join(', ') : 'none'}</p>
            <p><strong className="text-ink">Holes:</strong> {an.holes.length ? an.holes.map((h) => `(${h.x}, ${fmt(h.y, 3)})`).join(', ') : 'none'}</p>
            <p><strong className="text-ink">End behaviour:</strong> {an.horizontal !== null ? `y → ${an.horizontal}` : an.oblique ? `follows y = ${fmt(an.oblique.slope, 3)}x + ${fmt(an.oblique.intercept, 3)}` : 'grows without bound'}</p>
            <p><strong className="text-ink">y-intercept:</strong> {an.yIntercept === null ? 'none' : fmt(an.yIntercept, 3)}</p>
            <p className="tabular-nums"><strong className="text-ink">f({fmt(probe, 3)}) =</strong> {Number.isFinite(evalRational(r, probe)) ? fmt(evalRational(r, probe), 4) : 'undefined'}</p>
          </div>
          {an.verticalAsymptotes.length > 0 && (
            <p className="mt-2 text-sm text-soft">
              {an.verticalAsymptotes.map((v) => {
                const s = sidesAt(r, v)
                return `At x = ${v}: the graph goes to ${s.left > 0 ? '+∞' : '−∞'} on the left and ${s.right > 0 ? '+∞' : '−∞'} on the right. `
              })}
            </p>
          )}
        </Card>
      </Section>

      <Section title="End behaviour: compare degrees">
        <Prose>
          <p>For large |x| only the highest powers matter. Compare the degree of the numerator (m) with the degree of the denominator (n):</p>
        </Prose>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          <Note title="m < n"><p>The bottom wins. f(x) → 0, so the x-axis (y = 0) is the horizontal asymptote.</p></Note>
          <Note title="m = n"><p>Top and bottom grow equally. f(x) → (leading coefficient of top)/(leading coefficient of bottom).</p></Note>
          <Note title="m = n + 1"><p>The top wins by one power: an <strong>oblique (slant)</strong> asymptote y = mx + b, found by polynomial long division. If m &gt; n + 1 there is no line, just a curve.</p></Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Calling a cancelled factor an asymptote (it is a hole). Forgetting to write the hole as a point: its y-value comes from the <em>cancelled</em> function. Thinking a graph can never cross its horizontal asymptote (it can, in the middle; the asymptote describes the far ends). Treating a repeated factor like a single one: an even power in the denominator makes the graph go to the same infinity on both sides.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>f(x) = (x² − 9)/(x − 3). What happens at x = 3?</>}
            options={['Vertical asymptote', 'Hole at (3, 6)', 'Zero at x = 3', 'Hole at (3, 0)']}
            answer={1}
            hint="Factor the numerator: (x − 3)(x + 3). What cancels?"
            explain={<>f(x) = x + 3 everywhere except x = 3, so the graph is the line y = x + 3 with a hole at (3, 6).</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>f(x) = (3x² + 1)/(x² − 4). What is the horizontal asymptote y = ?</>}
            answer={3}
            hint="Same degree: take the ratio of leading coefficients."
            explain={<>Both degrees are 2, so f → 3/1 = 3.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>f(x) = (x + 2)/(x² − x − 6). Which statement is correct?</>}
            options={['Vertical asymptotes at x = 3 and x = −2', 'Vertical asymptote at x = 3 and a hole at x = −2', 'Hole at x = 3 and asymptote at x = −2', 'No asymptotes']}
            answer={1}
            hint="x² − x − 6 = (x − 3)(x + 2). Cancel the common factor."
            explain={<>f = (x + 2)/((x − 3)(x + 2)). The (x + 2) cancels, leaving a hole at x = −2. The (x − 3) stays, giving a vertical asymptote at x = 3.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>The graph of f(x) = (x² + 1)/x has an oblique asymptote y = mx + b. What is m?</>}
            answer={1}
            hint="Divide: (x² + 1)/x = x + 1/x."
            explain={<>f(x) = x + 1/x. The 1/x piece vanishes for large |x|, leaving y = x (m = 1, b = 0).</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
