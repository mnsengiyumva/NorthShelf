import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { afterPositives, counts, posteriorNegative, posteriorPositive, positiveLR } from '../engines/bayes'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('bayes-theorem')!
const pct = (p: number) => `${(100 * p).toFixed(p < 0.1 ? 2 : 1)}%`

export default function BayesModule() {
  const [prev, setPrev] = useState(0.01)
  const [sens, setSens] = useState(0.9)
  const [spec, setSpec] = useState(0.95)
  const t = { prevalence: prev, sensitivity: sens, specificity: spec }
  const N = 10000
  const k = counts(t, N)
  const post = posteriorPositive(t)
  const pos = k.truePositive + k.falsePositive
  const W = 560
  const bar = (v: number, cls: string, label: string, x: number) => (
    <g key={label}>
      <rect x={x} y="10" width={Math.max((v / N) * W, 0)} height="40" className={cls} />
    </g>
  )
  const xs = [0, k.truePositive, k.truePositive + k.falseNegative, k.truePositive + k.falseNegative + k.falsePositive].map((v) => (v / N) * W)

  return (
    <ModuleShell meta={meta}>
      <Section title="The question everyone gets wrong">
        <Prose>
          <p>
            A disease affects 1% of people. A test catches 90% of people who have it, and gives a false alarm for 5% of people who do not. You test positive. What is the chance you actually have the disease?
          </p>
          <p>
            Most people (including many doctors) say about 90%. The correct answer is about <strong>{pct(posteriorPositive({ prevalence: 0.01, sensitivity: 0.9, specificity: 0.95 }))}</strong>. The mistake is confusing <em>P(positive | disease)</em>, which is how good the test is, with <em>P(disease | positive)</em>, which is what you want. Bayes’ theorem converts one into the other:
          </p>
          <p className="text-ink">P(disease | positive) = P(positive | disease) · P(disease) / P(positive)</p>
          <p>
            The missing piece is the <strong>base rate</strong>: because the disease is rare, most positive results come from the large healthy group, even with a small false-alarm rate.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: 10,000 people">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Prevalence" value={prev} min={0.001} max={0.5} step={0.001} onChange={setPrev} width="w-48" format={pct} />
            <Slider label="Sensitivity (true positive rate)" value={sens} min={0.5} max={0.999} step={0.001} onChange={setSens} width="w-48" format={pct} />
            <Slider label="Specificity (true negative rate)" value={spec} min={0.5} max={0.999} step={0.001} onChange={setSpec} width="w-48" format={pct} />
          </div>
          <svg viewBox={`0 0 ${W + 20} 90`} className="mt-3 h-auto w-full" role="img" aria-label="Population split into true positives, false negatives, false positives and true negatives">
            <g transform="translate(10,0)">
              {bar(k.truePositive, 'fill-brand', 'TP', xs[0])}
              {bar(k.falseNegative, 'fill-muted', 'FN', xs[1])}
              {bar(k.falsePositive, 'fill-warn', 'FP', xs[2])}
              {bar(k.trueNegative, 'fill-ok-soft', 'TN', xs[3])}
              <rect x="0" y="10" width={W} height="40" fill="none" className="stroke-ink" />
              <text x="0" y="72" className="fill-ink text-[11px]">Left to right: sick &amp; positive, sick &amp; negative, healthy &amp; positive, healthy &amp; negative</text>
            </g>
          </svg>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full max-w-xl border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b border-line-strong text-left text-ink">
                  <th className="py-1.5 pr-3" />
                  <th className="py-1.5 pr-3">Test positive</th>
                  <th className="py-1.5 pr-3">Test negative</th>
                  <th className="py-1.5">Total</th>
                </tr>
              </thead>
              <tbody className="text-soft">
                <tr className="border-b border-line"><td className="py-1.5 pr-3 text-ink">Has disease</td><td className="pr-3 font-semibold text-brand">{Math.round(k.truePositive)}</td><td className="pr-3">{Math.round(k.falseNegative)}</td><td>{Math.round(N * prev)}</td></tr>
                <tr className="border-b border-line"><td className="py-1.5 pr-3 text-ink">No disease</td><td className="pr-3 font-semibold text-warn">{Math.round(k.falsePositive)}</td><td className="pr-3">{Math.round(k.trueNegative)}</td><td>{Math.round(N * (1 - prev))}</td></tr>
                <tr><td className="py-1.5 pr-3 text-ink">Total</td><td className="pr-3">{Math.round(pos)}</td><td className="pr-3">{Math.round(N - pos)}</td><td>{N}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-soft tabular-nums" aria-live="polite">
            Of the {Math.round(pos)} positive tests, {Math.round(k.truePositive)} are real: P(disease | positive) = {Math.round(k.truePositive)}/{Math.round(pos)} = <strong className="text-ink">{pct(post)}</strong>.
            And a negative test leaves a {pct(posteriorNegative(t))} chance of disease.
          </p>
          <p className="mt-1 text-xs text-muted">Counting people (“natural frequencies”) is the easiest way to do Bayes’ theorem by hand: it always gives exactly the same answer as the formula.</p>
        </Card>
      </Section>

      <Section title="Updating with more evidence">
        <Prose>
          <p>
            Bayes’ theorem is a rule for updating beliefs. Today’s posterior becomes tomorrow’s prior. In odds form it is especially simple: <strong>posterior odds = prior odds × likelihood ratio</strong>. For a positive result the likelihood ratio is sensitivity/(1 − specificity) = <strong>{fmt(positiveLR(t), 4)}</strong> here. If the test is independent each time, repeated positive results compound:
          </p>
        </Prose>
        <Card className="mt-3">
          <table className="w-full max-w-md border-collapse text-sm tabular-nums">
            <thead><tr className="border-b border-line-strong text-left text-ink"><th className="py-1.5">Positive tests in a row</th><th>P(disease)</th></tr></thead>
            <tbody className="text-soft">
              {[0, 1, 2, 3, 4].map((n) => (
                <tr key={n} className="border-b border-line"><td className="py-1.5">{n}</td><td className="font-semibold text-ink">{pct(afterPositives(t, n))}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">This is why a second, independent confirmation test is standard practice for rare conditions.</p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Ignoring the base rate (“the test is 90% accurate so I am 90% likely to be sick”). Swapping P(A|B) with P(B|A): the chance a person who is guilty has the evidence is not the chance a person with the evidence is guilty. Assuming repeated tests are independent when they share the same flaw.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>1000 people, 2% have a condition. The test has 100% sensitivity and 90% specificity. How many people test positive?</>}
            answer={118}
            hint="20 sick people all test positive. Of the 980 healthy people, 10% give false positives."
            explain={<>20 true positives + 0.10 × 980 = 98 false positives = 118.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>Using the same numbers, what percent of positives actually have the condition (to the nearest whole percent)?</>}
            answer={17}
            tolerance={1}
            hint="20 out of 118."
            explain={<>20/118 = 16.9%, about 17%.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>For the same test, what would most improve the chance a positive result is real?</>}
            options={['Using it only on a group where the condition is more common', 'Telling patients to be less worried', 'Testing them with a different machine of the same quality only once', 'Nothing can change it']}
            answer={0}
            hint="The posterior depends on the prior (base rate)."
            explain={<>If the condition is more common in the tested group, true positives rise relative to false positives, so a positive is more likely to be real. This is why screening targets high-risk groups.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>Which of these is NOT the same as P(disease | positive)?</>}
            options={['P(positive | disease)', 'True positives ÷ all positives', 'P(disease and positive) ÷ P(positive)', 'The positive predictive value']}
            answer={0}
            hint="Which one conditions on the disease instead of on the test?"
            explain={<>P(positive | disease) is the sensitivity. The others are all ways of writing P(disease | positive), also called the positive predictive value.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
