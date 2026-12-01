import { useMemo, useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { bestIndicator, buffer, curve, equivalenceVolume, INDICATORS, pKa, species, titrationPH, weakAcidApprox, type Titration } from '../engines/acidbase'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('ph-titration')!

const ACIDS = [
  { id: 'strong', label: 'Strong acid (HCl)', Ka: Infinity },
  { id: 'acetic', label: 'Acetic acid (Ka = 1.8×10⁻⁵)', Ka: 1.8e-5 },
  { id: 'weak', label: 'Very weak acid (Ka = 1×10⁻⁸)', Ka: 1e-8 },
]

export default function TitrationModule() {
  const [acid, setAcid] = useState('acetic')
  const [Ca, setCa] = useState(0.1)
  const [Vb, setVb] = useState(10)
  const Ka = ACIDS.find((a) => a.id === acid)!.Ka
  const t: Titration = { Ca, Va: 0.025, Cb: 0.1, Ka }
  const Veq = equivalenceVolume(t) * 1000 // mL
  const pts = useMemo(() => curve(t, 0.06, 240), [Ca, Ka]) // eslint-disable-line react-hooks/exhaustive-deps
  const ph = titrationPH(t, Vb / 1000)
  const phEq = titrationPH(t, Veq / 1000)
  const sp = species(t, Vb / 1000)
  const ind = bestIndicator(phEq)
  const [pka, setPka] = useState(4.76)
  const [ratio, setRatio] = useState(1)

  return (
    <ModuleShell meta={meta}>
      <Section title="The pH scale in one paragraph">
        <Prose>
          <p>
            <strong>pH = −log₁₀[H⁺]</strong>. Because it is a logarithm, each pH unit is a factor of 10 in hydrogen-ion concentration: pH 3 is ten times more acidic than pH 4 and a hundred times more acidic than pH 5. At 25 °C, [H⁺][OH⁻] = 10⁻¹⁴, so pH 7 is neutral, below 7 is acidic, above 7 is basic.
          </p>
          <p>
            <strong>Strong acids</strong> (HCl, HNO₃) dissociate completely: 0.10 M HCl gives [H⁺] = 0.10 M, pH 1. <strong>Weak acids</strong> (acetic acid) dissociate only slightly: HA ⇌ H⁺ + A⁻ with Ka = [H⁺][A⁻]/[HA]. For 0.10 M acetic acid, [H⁺] ≈ √(Ka·C) = √(1.8×10⁻⁵ × 0.10) = 1.3×10⁻³ M, so the pH is {fmt(weakAcidApprox(1.8e-5, 0.1), 3)}, not 1.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: titrate an acid with NaOH">
        <p className="mb-3 text-sm text-soft">25.0 mL of acid in a flask, 0.100 M NaOH added from a burette. Drag the slider to add base and watch the pH.</p>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Acid">
          {ACIDS.map((a) => (
            <button key={a.id} type="button" aria-pressed={a.id === acid} className={`${btnSecondary} ${a.id === acid ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setAcid(a.id)}>
              {a.label}
            </button>
          ))}
        </div>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Acid concentration (M)" value={Ca} min={0.02} max={0.2} step={0.01} onChange={setCa} format={(v) => v.toFixed(2)} />
            <Slider label="NaOH added (mL)" value={Vb} min={0} max={60} step={0.5} width="w-64" onChange={setVb} format={(v) => v.toFixed(1)} />
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, 60]} yDomain={[0, 14]} height={300} label="Titration curve: pH against volume of base added">
              {({ sx, sy }) => (
                <>
                  <rect x={sx(0)} y={sy(INDICATORS[3].hi)} width={sx(60) - sx(0)} height={sy(INDICATORS[3].lo) - sy(INDICATORS[3].hi)} className="fill-warn-soft" opacity="0.6" />
                  <line x1={sx(Veq)} x2={sx(Veq)} y1={sy(0)} y2={sy(14)} strokeDasharray="4 4" className="stroke-muted" />
                  <line x1={sx(0)} x2={sx(60)} y1={sy(7)} y2={sy(7)} strokeDasharray="2 4" className="stroke-muted" />
                  <path d={pts.map((p, i) => `${i ? 'L' : 'M'}${sx(p.v * 1000).toFixed(1)} ${sy(p.pH).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <circle cx={sx(Vb)} cy={sy(ph)} r="6" className="fill-warn stroke-surface" strokeWidth="2" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Dashed vertical: equivalence point ({fmt(Veq, 4)} mL). Shaded band: phenolphthalein’s colour-change range (pH 8.2–10).</p>
          </div>
          <div className="mt-3 grid gap-3 text-sm text-soft sm:grid-cols-2">
            <p className="tabular-nums" aria-live="polite">
              After {fmt(Vb, 3)} mL: <strong className="text-ink">pH = {fmt(ph, 3)}</strong> ({ph < 6.9 ? 'acidic' : ph > 7.1 ? 'basic' : 'neutral'})
            </p>
            <p className="tabular-nums">
              [H⁺] = {fmt(sp.h, 3)} M · [HA] = {fmt(sp.HA, 3)} M · [A⁻] = {fmt(sp.A, 3)} M
            </p>
            <p className="tabular-nums">
              Equivalence point: V = C<sub>a</sub>V<sub>a</sub>/C<sub>b</sub> = {fmt(Ca, 3)} × 25.0 / 0.100 = <strong className="text-ink">{fmt(Veq, 4)} mL</strong>, pH there = <strong className="text-ink">{fmt(phEq, 3)}</strong>
            </p>
            <p>Suitable indicator: <strong className="text-ink">{ind.name}</strong> (changes colour at pH {ind.lo}–{ind.hi}).</p>
          </div>
        </Card>
      </Section>

      <Section title="Reading the curve">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Strong acid + strong base">
            <p>Flat and acidic at first, then a very steep jump through pH 7 at the equivalence point, where only a neutral salt and water remain (pH exactly 7). Any indicator that changes between about pH 4 and 10 works.</p>
          </Note>
          <Note title="Weak acid + strong base">
            <p>The start is higher (weak acids give less H⁺). There is a gentle “buffer region”, then a steeper jump, and the equivalence point is above 7, because the A⁻ left over is a weak base that makes OH⁻. Phenolphthalein suits it; methyl orange would change far too early.</p>
          </Note>
          <Note title="The half-equivalence point">
            <p>When exactly half of the acid has been neutralised, [HA] = [A⁻], so the pH equals the pKa. Try it with acetic acid: at {fmt(Veq / 2, 4)} mL the pH is {fmt(titrationPH({ Ca, Va: 0.025, Cb: 0.1, Ka: 1.8e-5 }, Veq / 2000), 3)}, and pKa = {fmt(pKa(1.8e-5), 3)}. This is how pKa values are measured.</p>
          </Note>
          <Note title="Past the equivalence point" tone="warn">
            <p>After the equivalence point the pH is controlled only by the excess strong base, so every curve ends up in the same place regardless of the acid.</p>
          </Note>
        </div>
      </Section>

      <Section title="Buffers: the Henderson–Hasselbalch equation">
        <Prose>
          <p>
            A <strong>buffer</strong> is a weak acid together with its conjugate base. It resists changes in pH because added acid is consumed by A⁻ and added base is consumed by HA. The pH depends on the <em>ratio</em>:
          </p>
          <p className="text-ink">pH = pKa + log₁₀([A⁻] / [HA])</p>
          <p>
            Equal amounts give pH = pKa. Ten times more base than acid raises the pH by exactly one unit. A buffer works best within ±1 pH unit of its pKa.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="pKa" value={pka} min={2} max={11} step={0.01} onChange={setPka} format={(v) => v.toFixed(2)} />
            <Slider label="[A⁻] / [HA]" value={ratio} min={0.1} max={10} step={0.1} onChange={setRatio} format={(v) => v.toFixed(1)} />
          </div>
          <p className="mt-3 tabular-nums text-sm text-soft">
            pH = {fmt(pka, 3)} + log₁₀({fmt(ratio, 3)}) = <strong className="text-ink">{fmt(buffer(pka, ratio, 1), 4)}</strong>
          </p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Using the weak-acid formula for a strong acid (or the reverse). Forgetting that pH is logarithmic when comparing two solutions. Expecting pH 7 at the equivalence point of every titration (only strong–strong). Using Henderson–Hasselbalch for pure weak acid with no conjugate base present.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>What is the pH of 0.0010 M HCl?</>}
            answer={3}
            tolerance={0.01}
            hint="HCl is a strong acid, so [H⁺] = 0.0010 M."
            explain={<>pH = −log(1.0×10⁻³) = 3.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>Solution A has pH 3 and solution B has pH 5. Solution A has…</>}
            options={['2 times more H⁺', '20 times more H⁺', '100 times more H⁺', '1/100 as much H⁺']}
            answer={2}
            hint="Each pH unit is a factor of 10."
            explain={<>Two pH units is 10² = 100 times the hydrogen-ion concentration.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>25.0 mL of 0.200 M HCl is titrated with 0.100 M NaOH. How many mL of NaOH reach the equivalence point?</>}
            answer={50}
            hint="Moles of acid = 0.200 × 0.0250 = 0.00500 mol. Equal moles of base are needed."
            explain={<>V = 0.00500 mol ÷ 0.100 M = 0.0500 L = 50.0 mL.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>A buffer contains 0.10 M acetic acid and 0.10 M acetate (pKa = 4.76). Then the acetate is changed to 1.0 M with the acid kept at 0.10 M. What is the new pH?</>}
            answer={5.76}
            tolerance={0.02}
            hint="Ratio [A⁻]/[HA] is now 10, and log 10 = 1."
            explain={<>pH = 4.76 + log(1.0/0.10) = 5.76.</>}
          />
          <ChoiceQuestion
            number={5}
            prompt={<>Why is the equivalence point of a weak acid–strong base titration above pH 7?</>}
            options={['The base is stronger than the acid so some is left over', 'The conjugate base of the weak acid reacts with water, making OH⁻', 'Water is basic at 25 °C', 'The titration was done too fast']}
            answer={1}
            hint="What species is in the flask at equivalence?"
            explain={<>At equivalence all the acid has become A⁻, a weak base, and A⁻ + H₂O ⇌ HA + OH⁻ makes the solution slightly basic.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
