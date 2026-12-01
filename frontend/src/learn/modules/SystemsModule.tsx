import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { asFunction, eliminateX, eqText, solve, type Eq } from '../engines/systems'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('systems-of-equations')!

const PRESETS: { label: string; e1: Eq; e2: Eq }[] = [
  { label: 'One solution', e1: { a: 1, b: 1, c: 5 }, e2: { a: 1, b: -1, c: 1 } },
  { label: 'No solution (parallel)', e1: { a: 1, b: 1, c: 5 }, e2: { a: 2, b: 2, c: 7 } },
  { label: 'Infinitely many (same line)', e1: { a: 1, b: 1, c: 5 }, e2: { a: 2, b: 2, c: 10 } },
  { label: 'Tickets problem', e1: { a: 1, b: 1, c: 10 }, e2: { a: 8, b: 5, c: 65 } },
]

function EqSliders({ name, e, set }: { name: string; e: Eq; set: (e: Eq) => void }) {
  return (
    <div>
      <p className="text-sm font-semibold text-ink">
        {name}: <span className="font-normal tabular-nums">{eqText(e)}</span>
      </p>
      <div className="mt-1 flex flex-wrap gap-x-5 gap-y-2">
        <Slider label="x coefficient" value={e.a} min={-9} max={9} onChange={(a) => set({ ...e, a })} width="w-36" />
        <Slider label="y coefficient" value={e.b} min={-9} max={9} onChange={(b) => set({ ...e, b })} width="w-36" />
        <Slider label="right side" value={e.c} min={-20} max={20} onChange={(c) => set({ ...e, c })} width="w-36" />
      </div>
    </div>
  )
}

function lineElement(e: Eq, sx: (x: number) => number, sy: (y: number) => number, x0: number, x1: number, y0: number, y1: number, cls: string) {
  const f = asFunction(e)
  if (f) return <path d={curvePath(f, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className={cls} />
  if (e.a !== 0) {
    const x = e.c / e.a
    return <line x1={sx(x)} x2={sx(x)} y1={sy(y0)} y2={sy(y1)} strokeWidth="2.5" className={cls} />
  }
  return null
}

export default function SystemsModule() {
  const [e1, setE1] = useState<Eq>(PRESETS[0].e1)
  const [e2, setE2] = useState<Eq>(PRESETS[0].e2)
  const sol = solve(e1, e2)
  const el = eliminateX(e1, e2)

  const verdict =
    sol.kind === 'unique'
      ? `One solution: the lines cross at (${fmt(sol.x, 4)}, ${fmt(sol.y, 4)}).`
      : sol.kind === 'none'
        ? 'No solution: the lines are parallel, so they never meet.'
        : 'Infinitely many solutions: both equations describe the same line.'

  return (
    <ModuleShell meta={meta}>
      <Section title="What does “solve a system” mean?">
        <Prose>
          <p>
            One equation with two unknowns, like <code>x + y = 5</code>, has infinitely many solutions: (0, 5), (1, 4), (2, 3), (2.5, 2.5)… Plot them all and they form a <strong>line</strong>. Every point on that line is a solution of that equation, and every point off the line is not.
          </p>
          <p>
            A <strong>system</strong> is two equations that must both be true at once. So a solution is a point that lies on <em>both</em> lines. That is why solving a system is the same as finding where two lines cross. Change the numbers below and watch the lines.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Preset systems">
          {PRESETS.map((p) => (
            <button key={p.label} type="button" className={btnSecondary} onClick={() => { setE1(p.e1); setE2(p.e2) }}>
              {p.label}
            </button>
          ))}
        </div>
        <Card>
          <div className="grid gap-4 lg:grid-cols-2">
            <EqSliders name="Equation 1 (blue)" e={e1} set={setE1} />
            <EqSliders name="Equation 2 (amber)" e={e2} set={setE2} />
          </div>
        </Card>
        <Card className="mt-4">
          <Plot xDomain={[-10, 10]} yDomain={[-10, 10]} label={`Graph of ${eqText(e1)} and ${eqText(e2)}`}>
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <>
                {lineElement(e1, sx, sy, x0, x1, y0, y1, 'stroke-brand')}
                {lineElement(e2, sx, sy, x0, x1, y0, y1, 'stroke-warn')}
                {sol.kind === 'unique' && <circle cx={sx(sol.x)} cy={sy(sol.y)} r="6" className="fill-ink stroke-surface" strokeWidth="2" />}
              </>
            )}
          </Plot>
          <p className="mt-2 font-medium text-ink" aria-live="polite">
            {verdict}
          </p>
        </Card>
      </Section>

      <Section title="The three possible outcomes">
        <Prose>
          <p>Two straight lines in a plane can only be in one of three situations, and that is the whole story:</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong>They cross once</strong>: they have different slopes. Exactly one solution.
            </li>
            <li>
              <strong>They are parallel</strong>: same slope, different intercepts. No point is on both lines, so <em>no solution</em>. In algebra you will end up with something false like <code>0 = 4</code>.
            </li>
            <li>
              <strong>They are the same line</strong>: same slope and same intercept. Every point of the line is a solution, so <em>infinitely many</em>. In algebra you will end up with something always true like <code>0 = 0</code>.
            </li>
          </ul>
          <p>
            To compare slopes without graphing, write each equation as <code>y = mx + b</code>. For <code>ax + by = c</code>, the slope is <code>m = −a/b</code>.
          </p>
        </Prose>
      </Section>

      <Section title="Solving it with algebra">
        {sol.kind === 'unique' && el && e1.a !== 0 && e2.a !== 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <h3 className="text-sm font-semibold text-ink">Elimination (for the system above)</h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-soft">
                <li>
                  Line the equations up: <code>{eqText(e1)}</code> and <code>{eqText(e2)}</code>.
                </li>
                <li>
                  Make the x-coefficients opposites. Multiply equation 1 by <strong>{el.m1}</strong> and equation 2 by <strong>{el.m2}</strong>.
                </li>
                <li>
                  Add the two new equations. The x terms cancel, leaving <code>{fmt(el.B, 4)}y = {fmt(el.C, 4)}</code>.
                </li>
                <li>
                  Divide: <code>y = {fmt(sol.y, 4)}</code>.
                </li>
                <li>
                  Put that y into either original equation to find x: <code>x = {fmt(sol.x, 4)}</code>.
                </li>
              </ol>
            </Card>
            <Card>
              <h3 className="text-sm font-semibold text-ink">Check in BOTH equations</h3>
              <p className="mt-2 text-sm text-soft">
                Equation 1: {e1.a}({fmt(sol.x, 3)}) + {e1.b}({fmt(sol.y, 3)}) = <strong className="text-ink">{fmt(e1.a * sol.x + e1.b * sol.y, 4)}</strong>, and the right side is {e1.c}.
              </p>
              <p className="mt-1 text-sm text-soft">
                Equation 2: {e2.a}({fmt(sol.x, 3)}) + {e2.b}({fmt(sol.y, 3)}) = <strong className="text-ink">{fmt(e2.a * sol.x + e2.b * sol.y, 4)}</strong>, and the right side is {e2.c}.
              </p>
              <p className="mt-2 text-sm text-soft">If it works in only one equation, the point is on only one line, and it is not a solution of the system.</p>
            </Card>
          </div>
        ) : sol.kind === 'unique' ? (
          <Card>
            <p className="text-sm text-soft">
              One of the equations has no x term, so it already tells you something directly: solve it for y, then substitute that value into the other equation to find x. Here that gives y = {fmt(sol.y, 4)} and x = {fmt(sol.x, 4)}. Check both values in both equations.
            </p>
          </Card>
        ) : (
          <Card>
            <p className="text-sm text-soft">
              {sol.kind === 'none'
                ? 'When you try to eliminate a variable here, both variables vanish and you are left with a false statement such as 0 = 7. That is the algebra telling you the lines are parallel.'
                : 'When you try to eliminate a variable here, both variables vanish and you are left with a true statement such as 0 = 0. That is the algebra telling you the equations are the same line.'}
            </p>
          </Card>
        )}
        <div className="mt-4 space-y-3">
          <Note title="Substitution: when one variable is already alone">
            <p>
              Use it when an equation looks like <code>y = 2x + 1</code>. Replace y in the other equation with <code>2x + 1</code>, solve for x, then use <code>y = 2x + 1</code> again for y. Elimination is usually faster when both equations look like <code>ax + by = c</code>.
            </p>
          </Note>
          <Note title="Worked example: a word problem" tone="example">
            <p>
              Adult tickets cost $8 and student tickets cost $5. 10 tickets were sold for $65 in total. Let <code>x</code> be adult tickets and <code>y</code> student tickets. Then <code>x + y = 10</code> (the count) and <code>8x + 5y = 65</code> (the money). The “Tickets problem” preset shows the lines crossing at (5, 5): 5 adult and 5 student tickets. Check: 5 + 5 = 10 and 40 + 25 = 65.
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Multiplying only one side of an equation when you scale it; forgetting to multiply the right side too. Solving for one variable and stopping, since a solution is a pair (x, y). Not checking in both equations.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>How many solutions does <code>2x + 4y = 8</code>, <code>x + 2y = 7</code> have?</>}
            options={['One', 'None', 'Infinitely many']}
            answer={1}
            hint="Divide the first equation by 2. Compare it with the second."
            explain={<>The first equation divided by 2 is x + 2y = 4, but the second says x + 2y = 7. The same left side cannot equal 4 and 7, so the lines are parallel: no solution.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>How many solutions does <code>3x − 6y = 9</code>, <code>x − 2y = 3</code> have?</>}
            options={['One', 'None', 'Infinitely many']}
            answer={2}
            hint="Divide the first equation by 3."
            explain={<>Dividing 3x − 6y = 9 by 3 gives x − 2y = 3, exactly the second equation. They are the same line, so every point on it is a solution.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>Solve <code>x + y = 7</code>, <code>x − y = 3</code>. What is x?</>}
            answer={5}
            hint="Add the two equations: the y terms cancel."
            explain={<>Adding gives 2x = 10, so x = 5. Then y = 7 − 5 = 2. Check: 5 − 2 = 3 ✓.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>A school sells 12 tickets: adult tickets cost $6, child tickets cost $4, and the total is $62. How many adult tickets were sold?</>}
            answer={7}
            hint="Let x be adult, y be child. x + y = 12 and 6x + 4y = 62. Replace y with 12 − x."
            explain={<>6x + 4(12 − x) = 62 gives 2x + 48 = 62, so x = 7 adult and y = 5 child. Check: 42 + 20 = 62 ✓.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
