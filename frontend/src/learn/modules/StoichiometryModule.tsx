import { useMemo, useState } from 'react'
import { btnSecondary, fieldClass } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { balance, EXAMPLES, limitingReagent, molarMass, parseFormula, percentYield, theoreticalYield } from '../engines/stoich'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('stoichiometry')!

const sub = (f: string) => f.replace(/(\d+)/g, (m) => String.fromCharCode(...[...m].map((d) => 0x2080 + Number(d))))

function parseSide(text: string): string[] {
  return text.split('+').map((x) => x.trim()).filter(Boolean)
}

export default function StoichiometryModule() {
  const [mf, setMf] = useState('Ca(OH)2')
  let mfResult: { counts: Record<string, number>; mass: number } | null = null
  let mfError = ''
  try {
    mfResult = { counts: parseFormula(mf), mass: molarMass(mf) }
  } catch (e) {
    mfError = (e as Error).message
  }

  const [eqText, setEqText] = useState('C3H8 + O2 -> CO2 + H2O')
  const [lhs, rhs] = eqText.split(/->|→|=/)
  let balanceError = ''
  let coeffs: number[] | null = null
  let reactants: string[] = []
  let products: string[] = []
  try {
    reactants = parseSide(lhs ?? '')
    products = parseSide(rhs ?? '')
    if (reactants.length === 0 || products.length === 0) throw new Error('Write the reactants, an arrow ->, then the products.')
    coeffs = balance(reactants, products)
    if (!coeffs) balanceError = 'These species cannot be balanced into a single whole-number equation. Check the formulas.'
  } catch (e) {
    balanceError = (e as Error).message
  }
  const atomRows = useMemo(() => {
    if (!coeffs) return []
    const els = [...new Set([...reactants, ...products].flatMap((f) => Object.keys(parseFormula(f))))]
    return els.map((el) => ({
      el,
      left: reactants.reduce((s, f, i) => s + (parseFormula(f)[el] ?? 0) * coeffs![i], 0),
      right: products.reduce((s, f, i) => s + (parseFormula(f)[el] ?? 0) * coeffs![reactants.length + i], 0),
    }))
  }, [coeffs, reactants, products])

  // limiting reagent: 2 H2 + O2 -> 2 H2O
  const LR = [
    { name: 'Hydrogen + oxygen → water', a: { f: 'H2', c: 2 }, b: { f: 'O2', c: 1 }, p: { f: 'H2O', c: 2 } },
    { name: 'Nitrogen + hydrogen → ammonia', a: { f: 'N2', c: 1 }, b: { f: 'H2', c: 3 }, p: { f: 'NH3', c: 2 } },
    { name: 'Iron + oxygen → rust', a: { f: 'Fe', c: 4 }, b: { f: 'O2', c: 3 }, p: { f: 'Fe2O3', c: 2 } },
  ]
  const [lrIdx, setLrIdx] = useState(0)
  const L = LR[lrIdx]
  const [ga, setGa] = useState(10)
  const [gb, setGb] = useState(48)
  const [actual, setActual] = useState(60)
  const lr = limitingReagent([{ formula: L.a.f, coeff: L.a.c, grams: ga }, { formula: L.b.f, coeff: L.b.c, grams: gb }])
  const theo = theoreticalYield(lr.extent, L.p.c, L.p.f)
  const maxNeeded = Math.max(...lr.moles.map((n, i) => n / (i === 0 ? L.a.c : L.b.c)), 0.01)

  return (
    <ModuleShell meta={meta}>
      <Section title="The mole: counting by weighing">
        <Prose>
          <p>
            Atoms are far too small to count one by one, so chemists count them in huge, fixed bunches. One <strong>mole</strong> is 6.022 × 10²³ particles (Avogadro’s number). The point of choosing this number is that <strong>one mole of any substance weighs its formula mass in grams</strong>. Carbon-12 atoms have mass 12 u, so 1 mol of carbon weighs 12 g. This lets you count particles with a balance.
          </p>
          <p>
            The <strong>molar mass</strong> (g/mol) of a compound is the sum of the atomic masses in its formula. Water, H₂O: 2(1.008) + 15.999 = 18.015 g/mol. Try your own formula (use capital letters, subscripts as plain digits, brackets for groups):
          </p>
        </Prose>
        <Card className="mt-3">
          <label className="block max-w-xs text-sm text-soft">
            Formula
            <input className={fieldClass} value={mf} onChange={(e) => setMf(e.target.value)} />
          </label>
          {mfResult ? (
            <div className="mt-3 text-sm text-soft">
              <p>
                Atoms: {Object.entries(mfResult.counts).map(([el, n]) => `${n} ${el}`).join(', ')}
              </p>
              <p className="mt-1">
                Molar mass of {sub(mf)} = <strong className="text-ink">{fmt(mfResult.mass, 5)} g/mol</strong>. So 1 mol weighs {fmt(mfResult.mass, 5)} g, and 10 g is {fmt(10 / mfResult.mass, 4)} mol.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-warn">{mfError}</p>
          )}
          <p className="mt-2 text-xs text-muted">Moles = grams ÷ molar mass. Grams = moles × molar mass.</p>
        </Card>
      </Section>

      <Section title="Balancing: atoms are never created or destroyed">
        <Prose>
          <p>
            A chemical equation must have the same number of each kind of atom on both sides, because a reaction only <em>rearranges</em> atoms. You balance it by choosing whole-number <strong>coefficients</strong> (the numbers in front of formulas). You can never change the <em>subscripts</em> inside a formula: that would change which substance it is.
          </p>
          <p>
            A method that works: (1) balance elements that appear in only one substance on each side first, (2) leave elements that appear alone, like O₂, until last, (3) if you end up with a fraction, multiply everything to clear it, (4) finish by counting every atom. Type any reaction below (use <code>-&gt;</code> for the arrow) and the balancer does the counting.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button key={ex.name} type="button" className={`${btnSecondary} !text-xs`} onClick={() => setEqText(`${ex.reactants.join(' + ')} -> ${ex.products.join(' + ')}`)}>
                {ex.name}
              </button>
            ))}
          </div>
          <label className="mt-3 block text-sm text-soft">
            Unbalanced equation
            <input className={fieldClass} value={eqText} onChange={(e) => setEqText(e.target.value)} />
          </label>
          {coeffs ? (
            <>
              <p className="mt-3 text-lg text-ink" aria-live="polite">
                {[...reactants.map((f, i) => `${coeffs![i] === 1 ? '' : coeffs![i] + ' '}${sub(f)}`)].join(' + ')} → {products.map((f, i) => `${coeffs![reactants.length + i] === 1 ? '' : coeffs![reactants.length + i] + ' '}${sub(f)}`).join(' + ')}
              </p>
              <table className="mt-2 w-full max-w-sm border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line-strong text-left text-ink">
                    <th className="py-1.5 pr-4">Atom</th>
                    <th className="py-1.5 pr-4">Reactants</th>
                    <th className="py-1.5">Products</th>
                  </tr>
                </thead>
                <tbody>
                  {atomRows.map((r) => (
                    <tr key={r.el} className="border-b border-line text-soft">
                      <td className="py-1 pr-4">{r.el}</td>
                      <td className="py-1 pr-4 tabular-nums">{r.left}</td>
                      <td className="py-1 tabular-nums">
                        {r.right} {r.left === r.right && <span className="text-ok">✓</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          ) : (
            <p className="mt-3 text-sm text-warn">{balanceError}</p>
          )}
        </Card>
      </Section>

      <Section title="The mole map: from grams to grams">
        <Prose>
          <p>
            The coefficients of a balanced equation are <strong>mole ratios</strong>. In <code>2 H₂ + O₂ → 2 H₂O</code>, 2 mol of H₂ react with 1 mol of O₂ to make 2 mol of water. They are not mass ratios. Every stoichiometry problem follows the same path:
          </p>
          <p className="text-ink">
            <strong>grams of A → moles of A → moles of B → grams of B</strong>
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>Divide by the molar mass of A to get moles of A.</li>
            <li>Multiply by (coefficient of B ÷ coefficient of A) to get moles of B.</li>
            <li>Multiply by the molar mass of B to get grams of B.</li>
          </ol>
        </Prose>
        <div className="mt-4">
          <Note title="Worked example" tone="example">
            <p>
              How many grams of water form from 8.0 g of H₂ (with plenty of O₂)? Moles H₂ = 8.0 / 2.016 = 3.97 mol. Ratio 2 H₂O : 2 H₂ = 1:1, so 3.97 mol H₂O. Mass = 3.97 × 18.015 = 71.5 g. Notice the product weighs more than the hydrogen: the oxygen’s mass is now in the water (mass is conserved).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Limiting reagents: who runs out first?">
        <Prose>
          <p>
            Reactants are rarely supplied in exactly the right ratio. The <strong>limiting reagent</strong> is the one that runs out first, and it decides how much product you can make. The others are <strong>in excess</strong>, and some is left over. To find it: convert each reactant to moles, divide by its coefficient, and the <em>smallest</em> number is the limiting one. Think of making sandwiches: 20 slices of bread and 5 slices of cheese make 5 cheese sandwiches, and the cheese is limiting.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-2">
            {LR.map((r, i) => (
              <button key={r.name} type="button" aria-pressed={i === lrIdx} className={`${btnSecondary} !text-xs ${i === lrIdx ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => { setLrIdx(i); setGa(i === 1 ? 28 : i === 2 ? 20 : 10); setGb(i === 1 ? 10 : i === 2 ? 10 : 48) }}>
                {r.name}
              </button>
            ))}
          </div>
          <p className="mt-3 text-lg text-ink">
            {L.a.c} {sub(L.a.f)} + {L.b.c} {sub(L.b.f)} → {L.p.c} {sub(L.p.f)}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-3">
            <Slider label={`Grams of ${sub(L.a.f)}`} value={ga} min={1} max={100} onChange={setGa} />
            <Slider label={`Grams of ${sub(L.b.f)}`} value={gb} min={1} max={100} onChange={setGb} />
          </div>
          <div className="mt-4 space-y-3">
            {[{ f: L.a.f, c: L.a.c, g: ga, i: 0 }, { f: L.b.f, c: L.b.c, g: gb, i: 1 }].map((r) => (
              <div key={r.f}>
                <p className="text-sm text-soft tabular-nums">
                  {sub(r.f)}: {r.g} g ÷ {fmt(molarMass(r.f), 4)} = <strong className="text-ink">{fmt(lr.moles[r.i], 4)} mol</strong>; ÷ coefficient {r.c} = <strong className="text-ink">{fmt(lr.moles[r.i] / r.c, 4)}</strong> {lr.limitingIndex === r.i && <span className="font-semibold text-warn">← smallest: limiting</span>}
                </p>
                <div className="mt-1 h-3 w-full overflow-hidden rounded bg-line">
                  <div className={`h-full ${lr.limitingIndex === r.i ? 'bg-warn' : 'bg-brand'}`} style={{ width: `${(lr.moles[r.i] / r.c / maxNeeded) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-soft tabular-nums" aria-live="polite">
            Limiting reagent: <strong className="text-ink">{sub(lr.limitingFormula)}</strong>. Leftover {sub(lr.limitingIndex === 0 ? L.b.f : L.a.f)}: <strong className="text-ink">{fmt(Math.max(0, lr.leftoverMoles[lr.limitingIndex === 0 ? 1 : 0]) * molarMass(lr.limitingIndex === 0 ? L.b.f : L.a.f), 4)} g</strong>. Theoretical yield of {sub(L.p.f)}: <strong className="text-ink">{fmt(theo, 4)} g</strong>.
          </p>
          <div className="mt-3 flex flex-wrap items-end gap-4">
            <Slider label={`Actual yield collected (g)`} value={actual} min={1} max={Math.max(100, Math.ceil(theo))} onChange={setActual} />
            <p className="text-sm text-soft">
              Percent yield = actual ÷ theoretical × 100 = <strong className="text-ink">{fmt(percentYield(actual, theo), 4)}%</strong>
            </p>
          </div>
        </Card>
        <div className="mt-4">
          <Note title="Common mistakes" tone="warn">
            <p>
              Comparing grams to decide the limiting reagent (compare moles divided by coefficients). Forgetting to balance first. Using the coefficient of the wrong species in the mole ratio. Using the mass of the excess reagent to compute the yield. Changing subscripts to balance. Actual yield can never be more than theoretical: if it is, the product is probably wet or impure.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>What is the molar mass of calcium hydroxide, Ca(OH)₂ (g/mol, nearest whole number)?</>}
            answer={74}
            tolerance={0.5}
            hint="Count atoms: 1 Ca, 2 O, 2 H. Ca = 40.08, O = 16.00, H = 1.008."
            explain={<>40.08 + 2(16.00) + 2(1.008) = 74.09 g/mol.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>Balance <code>C₃H₈ + O₂ → CO₂ + H₂O</code>. What is the coefficient of O₂?</>}
            options={['3', '4', '5', '7']}
            answer={2}
            hint="Balance C first (3 CO₂), then H (4 H₂O), then count O: 6 + 4 = 10 O atoms."
            explain={<>C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O. The right side has 3×2 + 4×1 = 10 oxygen atoms, which need 5 O₂ molecules.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>In N₂ + 3 H₂ → 2 NH₃, how many moles of NH₃ form from 3.0 mol of N₂ with excess H₂?</>}
            answer={6}
            hint="Mole ratio NH₃ : N₂ = 2 : 1."
            explain={<>3.0 mol N₂ × (2 mol NH₃ / 1 mol N₂) = 6.0 mol NH₃.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>For 2 H₂ + O₂ → 2 H₂O you have 4 mol H₂ and 3 mol O₂. Which is limiting?</>}
            options={['H₂', 'O₂', 'Neither', 'Cannot tell without masses']}
            answer={0}
            hint="Divide each mole amount by its coefficient: smaller wins."
            explain={<>H₂: 4/2 = 2. O₂: 3/1 = 3. The smaller number (2) belongs to H₂, so H₂ is limiting. Only 4 mol of water can form, and 1 mol of O₂ is left over.</>}
          />
          <NumberQuestion
            number={5}
            prompt={<>A reaction should theoretically produce 25.0 g of product, but you collect 20.0 g. What is the percent yield?</>}
            answer={80}
            hint="Percent yield = actual ÷ theoretical × 100."
            explain={<>20.0 / 25.0 × 100 = 80%.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
