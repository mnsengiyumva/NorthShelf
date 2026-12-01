import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { discriminant, evalQ, factorInts, findFactorPair, grouping, realRoots, rootKind, vertex, type Quad } from '../engines/quadratics'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('quadratics')!

const sgn = (v: number, first = false) => (v < 0 ? (first ? '−' : ' − ') : first ? '' : ' + ')
const co = (v: number) => (Math.abs(v) === 1 ? '' : fmt(Math.abs(v), 3))
const std = (q: Quad) =>
  `${q.a < 0 ? '−' : ''}${co(q.a)}x²${q.b !== 0 ? sgn(q.b) + co(q.b) + 'x' : ''}${q.c !== 0 ? sgn(q.c) + fmt(Math.abs(q.c), 3) : ''}`

export default function QuadraticsModule() {
  const [a, setA] = useState(1)
  const [b, setB] = useState(-4)
  const [c, setC] = useState(-5)
  const aOk = a !== 0
  const q: Quad = { a: aOk ? a : 0.5, b, c }
  const D = discriminant(q)
  const kind = rootKind(q)
  const roots = realRoots(q)
  const v = vertex(q)

  // factoring helper
  const [fa, setFa] = useState(6)
  const [fb, setFb] = useState(5)
  const [fc, setFc] = useState(-4)
  const pair = findFactorPair(fa, fb, fc)
  const grp = grouping(fa, fb, fc)
  const fac = factorInts(fa, fb, fc)

  const poly = (p: number, qq: number) => `${p === 1 ? '' : p}x${qq === 0 ? '' : qq > 0 ? ` + ${qq}` : ` − ${-qq}`}`

  return (
    <ModuleShell meta={meta}>
      <Section title="The big picture">
        <Prose>
          <p>
            A <strong>quadratic function</strong> is <code>f(x) = ax² + bx + c</code> with <code>a ≠ 0</code>. Its graph is a <strong>parabola</strong>: a symmetric U-shape (or upside-down U). Almost every quadratic question asks about one of four features of that curve:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              the <strong>roots</strong> (x-intercepts): where <code>f(x) = 0</code>,
            </li>
            <li>
              the <strong>vertex</strong>: the highest or lowest point,
            </li>
            <li>
              the <strong>axis of symmetry</strong>: the vertical line through the vertex,
            </li>
            <li>
              the <strong>y-intercept</strong>: where x = 0, which is always <code>c</code>.
            </li>
          </ul>
          <p>Play with a, b and c and watch all four move.</p>
        </Prose>
      </Section>

      <Section title="Experiment">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="a" value={a} min={-5} max={5} step={0.5} onChange={setA} />
            <Slider label="b" value={b} min={-10} max={10} step={1} onChange={setB} />
            <Slider label="c" value={c} min={-10} max={10} step={1} onChange={setC} />
          </div>
          {!aOk && <p className="mt-2 text-sm text-warn">a = 0 would make this a straight line, not a parabola, so the graph below uses a = 0.5.</p>}
        </Card>
        <Card className="mt-4">
          <Plot xDomain={[-10, 10]} yDomain={[-20, 20]} label={`Parabola y = ${std(q)}`}>
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <>
                <line x1={sx(v.h)} x2={sx(v.h)} y1={sy(y0)} y2={sy(y1)} strokeDasharray="5 4" className="stroke-muted" />
                <path d={curvePath((x) => evalQ(q, x), x0, x1, y0, y1, sx, sy, 500)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                {roots.map((r) => (
                  <circle key={r} cx={sx(r)} cy={sy(0)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                ))}
                <circle cx={sx(0)} cy={sy(c)} r="4.5" className="fill-ink stroke-surface" strokeWidth="2" />
                <circle cx={sx(v.h)} cy={sy(v.k)} r="6" className="fill-brand stroke-surface" strokeWidth="2" />
              </>
            )}
          </Plot>
          <p className="mt-2 text-xs text-muted">Blue dot: vertex. Amber dots: roots. Black dot: y-intercept. Dashed line: axis of symmetry.</p>
        </Card>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Card>
            <h3 className="text-sm font-semibold text-ink">Standard form</h3>
            <p className="mt-1 tabular-nums text-ink">y = {std(q)}</p>
            <p className="mt-2 text-sm text-soft">
              The parabola opens <strong>{q.a > 0 ? 'upward (smiling)' : 'downward (frowning)'}</strong> because a is {q.a > 0 ? 'positive' : 'negative'}. The y-intercept is c = {c}.
            </p>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold text-ink">Vertex form</h3>
            <p className="mt-1 tabular-nums text-ink">
              y = {fmt(q.a, 3)}(x {v.h < 0 ? '+' : '−'} {fmt(Math.abs(v.h), 3)})² {v.k < 0 ? '−' : '+'} {fmt(Math.abs(v.k), 3)}
            </p>
            <p className="mt-2 text-sm text-soft">
              Vertex ({fmt(v.h, 3)}, {fmt(v.k, 3)}) is the {q.a > 0 ? 'minimum' : 'maximum'} value of the function. Axis: x = {fmt(v.h, 3)}.
            </p>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold text-ink">Roots</h3>
            <p className="mt-1 tabular-nums text-ink">
              {kind === 'none' ? 'no real roots' : kind === 'one' ? `x = ${fmt(roots[0], 4)} (double root)` : `x = ${fmt(roots[0], 4)} and x = ${fmt(roots[1], 4)}`}
            </p>
            <p className="mt-2 text-sm text-soft">
              Discriminant b² − 4ac = {fmt(b * b, 3)} − {fmt(4 * q.a * c, 3)} = <strong className="text-ink">{fmt(D, 3)}</strong>.
            </p>
          </Card>
        </div>
      </Section>

      <Section title="What each coefficient does">
        <Prose>
          <p>
            <strong>a</strong> controls the direction and the width. Positive a opens upward, negative a opens downward. A bigger |a| makes the parabola narrower (it climbs faster); a small |a| makes it wide.
          </p>
          <p>
            <strong>c</strong> is the height where the curve crosses the y-axis, because at x = 0 the terms with x vanish and <code>f(0) = c</code>.
          </p>
          <p>
            <strong>b</strong> is the trickiest: it does not just slide the graph sideways. It moves the vertex to <code>x = −b / (2a)</code>. Try changing b and watch the axis of symmetry, while the y-intercept stays put.
          </p>
        </Prose>
        <div className="mt-4">
          <Note title="Why the vertex is at x = −b/(2a)">
            <p>
              A parabola is symmetric, so the vertex is exactly halfway between the two roots. The roots are <code>(−b + √D)/2a</code> and <code>(−b − √D)/2a</code>. Their average is <code>−b/2a</code>: the ± parts cancel. Even when there are no real roots, the same x-value is where the curve turns around.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="The discriminant counts the roots">
        <Prose>
          <p>
            The quadratic formula is <code>x = (−b ± √(b² − 4ac)) / (2a)</code>. The expression under the square root, <code>D = b² − 4ac</code>, is the <strong>discriminant</strong>. It decides how many real roots exist, because you can only take the square root of a number that is zero or positive:
          </p>
        </Prose>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {[
            { k: 'two', title: 'D > 0', body: 'Two different real roots. The parabola crosses the x-axis twice.' },
            { k: 'one', title: 'D = 0', body: 'One real root (a double root). The vertex touches the x-axis.' },
            { k: 'none', title: 'D < 0', body: 'No real roots. The parabola floats entirely above or below the x-axis.' },
          ].map((o) => (
            <Card key={o.k} className={kind === o.k ? 'border-brand ring-2 ring-[var(--brand)]' : ''}>
              <p className="font-semibold text-ink">{o.title}</p>
              <p className="mt-1 text-sm text-soft">{o.body}</p>
              {kind === o.k && <p className="mt-2 text-xs font-semibold text-brand">Your current parabola</p>}
            </Card>
          ))}
        </div>
      </Section>

      <Section title="Factoring by finding a number pair">
        <Prose>
          <p>
            Factoring undoes expanding. To factor <code>ax² + bx + c</code> with whole numbers: find two numbers <strong>m</strong> and <strong>n</strong> whose <em>product is a·c</em> and whose <em>sum is b</em>. Split the middle term into <code>mx + nx</code>, then factor by grouping. Choose numbers below.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="a" value={fa} min={1} max={8} onChange={setFa} width="w-36" />
            <Slider label="b" value={fb} min={-15} max={15} onChange={setFb} width="w-36" />
            <Slider label="c" value={fc} min={-15} max={15} onChange={setFc} width="w-36" />
          </div>
          <p className="mt-3 text-ink">
            Factor <code>{std({ a: fa, b: fb, c: fc })}</code>
          </p>
          {pair && grp && fac ? (
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-soft">
              <li>
                a·c = {fa} × {fc} = <strong className="text-ink">{fa * fc}</strong> and b = <strong className="text-ink">{fb}</strong>.
              </li>
              <li>
                Find m, n with m·n = {fa * fc} and m + n = {fb}: <strong className="text-ink">{grp.m}</strong> and <strong className="text-ink">{grp.n}</strong>.
              </li>
              <li>
                Split the middle: {fa}x² {grp.m < 0 ? '−' : '+'} {Math.abs(grp.m)}x {grp.n < 0 ? '−' : '+'} {Math.abs(grp.n)}x {fc < 0 ? '−' : '+'} {Math.abs(fc)}.
              </li>
              <li>
                Group: {grp.g1 === 1 ? '' : grp.g1}x({poly(grp.p, grp.q)}) {grp.k < 0 ? '−' : '+'} {Math.abs(grp.k)}({poly(grp.p, grp.q)}). Both groups contain the same bracket, which is the sign that you split correctly.
              </li>
              <li>
                Factor the bracket out: <strong className="text-ink">({poly(grp.p, grp.q)})({grp.g1 === 1 ? '' : grp.g1}x {grp.k < 0 ? '−' : '+'} {Math.abs(grp.k)})</strong>.
              </li>
              <li>Check by expanding: the product returns the original quadratic.</li>
            </ol>
          ) : (
            <p className="mt-2 text-sm text-soft">
              {fb === 0 && fc === 0 ? 'Try other values.' : `No pair of whole numbers has product ${fa * fc} and sum ${fb}, so this quadratic does not factor over the integers. It may still have real roots: use the quadratic formula (discriminant ${fmt(fb * fb - 4 * fa * fc, 3)}).`}
            </p>
          )}
        </Card>
        <div className="mt-4">
          <Note title="Quick tips for finding m and n">
            <p>
              If a·c is positive, m and n have the same sign (the sign of b). If a·c is negative, they have opposite signs, and the larger one has the sign of b. List factor pairs of |a·c| and look for the pair that adds or subtracts to b.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Completing the square">
        <Prose>
          <p>
            Completing the square rewrites standard form as vertex form, so you can read the vertex off directly. For your parabola above (<code>{std(q)}</code>):
          </p>
        </Prose>
        <Card className="mt-3">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-soft">
            <li>
              Factor a out of the x-terms: <code>{fmt(q.a, 3)}(x² {q.b / q.a < 0 ? '−' : '+'} {fmt(Math.abs(q.b / q.a), 3)}x) {c < 0 ? '−' : '+'} {Math.abs(c)}</code>
            </li>
            <li>
              Take half of the x-coefficient and square it: half of {fmt(q.b / q.a, 3)} is {fmt(q.b / (2 * q.a), 3)}, squared is <strong className="text-ink">{fmt((q.b / (2 * q.a)) ** 2, 4)}</strong>.
            </li>
            <li>
              Add and subtract it inside the bracket. The bracket is now a perfect square: <code>(x {v.h < 0 ? '+' : '−'} {fmt(Math.abs(v.h), 3)})²</code>.
            </li>
            <li>
              The subtracted amount sits outside, multiplied by a. Combine constants: <code>k = c − b²/(4a) = {fmt(v.k, 4)}</code>.
            </li>
            <li>
              Result: <strong className="text-ink">y = {fmt(q.a, 3)}(x {v.h < 0 ? '+' : '−'} {fmt(Math.abs(v.h), 3)})² {v.k < 0 ? '−' : '+'} {fmt(Math.abs(v.k), 3)}</strong>, so the vertex is ({fmt(v.h, 3)}, {fmt(v.k, 3)}).
            </li>
          </ol>
        </Card>
        <div className="mt-4">
          <Note title="Where the quadratic formula comes from" tone="example">
            <p>
              Do exactly these steps on the general <code>ax² + bx + c = 0</code>: complete the square, get <code>(x + b/2a)² = (b² − 4ac)/(4a²)</code>, take square roots, and solve for x. The formula is just completing the square done once, for all quadratics.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Common mistakes">
        <Note title="Watch out for these" tone="warn">
          <p>
            Forgetting that <code>(x − 3)²</code> has its vertex at x = <strong>+3</strong> (opposite sign). Dividing by 2a only partly in the formula (the 2a divides the whole numerator). Calling a quadratic “unfactorable” when it just does not factor over the integers (use the formula). Forgetting ± and finding only one root.
          </p>
        </Note>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>How many real roots does <code>2x² + 3x + 5</code> have?</>}
            options={['Two', 'One', 'None']}
            answer={2}
            hint="Compute the discriminant b² − 4ac."
            explain={<>D = 9 − 4(2)(5) = 9 − 40 = −31, which is negative, so there are no real roots. The parabola opens up and its minimum is above the x-axis.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>What is the x-coordinate of the vertex of <code>y = x² − 8x + 3</code>?</>}
            answer={4}
            hint="Use x = −b/(2a)."
            explain={<>x = −(−8)/(2·1) = 4. The y-value there is 16 − 32 + 3 = −13, so the vertex is (4, −13).</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Which is the factored form of <code>x² + x − 12</code>?</>}
            options={['(x + 6)(x − 2)', '(x + 4)(x − 3)', '(x − 4)(x + 3)', '(x + 12)(x − 1)']}
            answer={1}
            hint="Find two numbers with product −12 and sum +1."
            explain={<>The numbers are 4 and −3: 4 × (−3) = −12 and 4 + (−3) = 1. So (x + 4)(x − 3). Expanding gives x² − 3x + 4x − 12 = x² + x − 12 ✓.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>The function <code>y = −2(x − 3)² + 5</code> has what maximum value?</>}
            answer={5}
            hint="The squared term is never negative, and it is multiplied by −2."
            explain={<>(x − 3)² ≥ 0, so −2(x − 3)² ≤ 0, and the largest value happens when the square is 0, at x = 3. The maximum is 5.</>}
          />
          <NumberQuestion
            number={5}
            prompt={<>The quadratic <code>x² − 5x + 6</code> has two roots. What is their sum?</>}
            answer={5}
            hint="Factor it, or use sum of roots = −b/a."
            explain={<>x² − 5x + 6 = (x − 2)(x − 3), roots 2 and 3, sum 5. In general the sum of roots is −b/a and the product is c/a.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
