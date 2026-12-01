import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { between, cdf, pdf, quantile, withinK, zScore } from '../engines/normal'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('normal-distribution')!

const pct = (p: number) => `${(100 * p).toFixed(p < 0.01 ? 2 : 1)}%`

export default function NormalModule() {
  const [mu, setMu] = useState(100)
  const [sigma, setSigma] = useState(15)
  const [lo, setLo] = useState(85)
  const [hi, setHi] = useState(130)
  const a = Math.min(lo, hi)
  const b = Math.max(lo, hi)
  const prob = between(a, b, mu, sigma)
  const xMin = mu - 4 * sigma
  const xMax = mu + 4 * sigma
  const peak = pdf(mu, mu, sigma)
  const [p, setP] = useState(0.9)
  const q = quantile(p, mu, sigma)

  const shade = () => {
    const steps = 120
    const pts: string[] = []
    const x0 = Math.max(a, xMin)
    const x1 = Math.min(b, xMax)
    return { x0, x1, steps, pts }
  }
  void shade

  return (
    <ModuleShell meta={meta}>
      <Section title="The bell curve, and why it is everywhere">
        <Prose>
          <p>
            Heights, test scores, measurement errors and many other quantities pile up in a symmetric bell shape: most values near the average, fewer and fewer far away. This is the <strong>normal distribution</strong>, described by only two numbers: the mean <strong>μ</strong> (the centre) and the standard deviation <strong>σ</strong> (the spread). It appears so often because adding up many small independent effects always tends toward a bell curve (the central limit theorem).
          </p>
          <p>
            For a continuous quantity, probability is <strong>area under the curve</strong>. The total area is 1. The probability of falling between a and b is the area between them. The probability of any exact single value is zero.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: area is probability">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Mean μ" value={mu} min={50} max={150} onChange={setMu} width="w-36" />
            <Slider label="Std. deviation σ" value={sigma} min={5} max={30} onChange={setSigma} width="w-36" />
            <Slider label="From x =" value={lo} min={mu - 4 * sigma} max={mu + 4 * sigma} step={1} onChange={setLo} width="w-44" />
            <Slider label="To x =" value={hi} min={mu - 4 * sigma} max={mu + 4 * sigma} step={1} onChange={setHi} width="w-44" />
          </div>
          <div className="mt-3">
            <Plot xDomain={[50 - 120, 150 + 120]} yDomain={[0, 0.085]} height={280} label="Normal curve with shaded probability">
              {({ sx, sy }) => {
                const N = 160
                const x0 = Math.max(a, xMin)
                const x1 = Math.min(b, xMax)
                let d = `M${sx(x0)} ${sy(0)}`
                for (let i = 0; i <= N; i++) {
                  const x = x0 + ((x1 - x0) * i) / N
                  d += `L${sx(x).toFixed(1)} ${sy(pdf(x, mu, sigma)).toFixed(1)}`
                }
                d += `L${sx(x1)} ${sy(0)}Z`
                return (
                  <>
                    {x1 > x0 && <path d={d} className="fill-brand-soft" stroke="none" />}
                    <path d={curvePath((x) => pdf(x, mu, sigma), xMin, xMax, 0, 0.1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <line x1={sx(mu)} x2={sx(mu)} y1={sy(0)} y2={sy(peak)} strokeDasharray="4 4" className="stroke-muted" />
                  </>
                )
              }}
            </Plot>
          </div>
          <p className="mt-2 tabular-nums text-sm text-soft" aria-live="polite">
            P({a} &lt; X &lt; {b}) = Φ({fmt(zScore(b, mu, sigma), 3)}) − Φ({fmt(zScore(a, mu, sigma), 3)}) = {fmt(cdf(b, mu, sigma), 4)} − {fmt(cdf(a, mu, sigma), 4)} = <strong className="text-ink">{fmt(prob, 4)}</strong> ({pct(prob)})
          </p>
          <p className="mt-1 text-xs text-muted">Try IQ scores (μ = 100, σ = 15): about 16% of people score above 115. Make σ small and the curve becomes tall and narrow; the area stays 1.</p>
        </Card>
      </Section>

      <Section title="Standardising: z-scores">
        <Prose>
          <p>
            Every normal distribution is the same shape, just shifted and stretched. To compare them, convert to a <strong>z-score</strong>: how many standard deviations a value is from the mean.
          </p>
          <p className="text-ink">z = (x − μ) / σ</p>
          <p>
            After standardising, one table (or one function Φ) serves every normal distribution. A score of 130 on an IQ test (μ = 100, σ = 15) has z = {fmt(zScore(130, 100, 15), 3)}; a mark of 85 on a test with μ = 70, σ = 10 has z = {fmt(zScore(85, 70, 10), 3)}. The second is relatively more impressive.
          </p>
        </Prose>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((k) => (
            <Note key={k} title={`Within ${k} σ`}>
              <p>
                <strong>{pct(withinK(k))}</strong> of values lie within {k} standard deviation{k > 1 ? 's' : ''} of the mean. This is the “68–95–99.7 rule”.
              </p>
            </Note>
          ))}
        </div>
      </Section>

      <Section title="Working backwards: percentiles">
        <Prose>
          <p>
            Sometimes you know the probability and want the value: “what score puts you in the top 10%?” That is the inverse of Φ, the <strong>quantile</strong> (z-value). Move the slider to see the cut-off for any percentile.
          </p>
        </Prose>
        <Card className="mt-3">
          <Slider label="Probability below" value={p} min={0.01} max={0.99} step={0.01} onChange={setP} width="w-56" format={(v) => `${Math.round(v * 100)}%`} />
          <p className="mt-2 text-sm tabular-nums text-soft">
            z = <strong className="text-ink">{fmt(quantile(p), 4)}</strong>, so x = μ + zσ = {mu} + {fmt(quantile(p), 4)} × {sigma} = <strong className="text-ink">{fmt(q, 4)}</strong>. A value of {fmt(q, 3)} is higher than {Math.round(p * 100)}% of the population.
          </p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Mixing up σ with σ² (variance). Using the z-table as if it gave the area <em>above</em> z (it gives the area below). Forgetting that the probability of an exact value is 0, so “≤” and “&lt;” give the same answer. Applying the normal model to data that are clearly skewed (incomes, waiting times).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Exam marks have μ = 70 and σ = 8. What is the z-score of a mark of 86?</>}
            answer={2}
            hint="(86 − 70)/8."
            explain={<>z = 16/8 = 2. Only about 2.3% of students score higher.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>Heights have μ = 170 cm and σ = 10 cm. About what percent of people are between 160 and 180 cm? (Use the empirical rule.)</>}
            answer={68}
            tolerance={1}
            hint="That is within one standard deviation of the mean."
            explain={<>Within 1σ is about 68%.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Which is more unusual: a z-score of −2.5 or +1.8?</>}
            options={['−2.5, it is further from the mean', '+1.8, positive is more unusual', 'They are equally unusual', 'Cannot tell without μ and σ']}
            answer={0}
            hint="Unusualness depends on |z|."
            explain={<>The size of z, regardless of sign, says how far from average. |−2.5| &gt; |1.8|, so −2.5 is rarer.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>For a standard normal (μ = 0, σ = 1), what is P(Z &lt; 1.96) to 3 decimals?</>}
            answer={0.975}
            tolerance={0.001}
            hint="This is the famous 95% confidence interval value: 2.5% is left in each tail."
            explain={<>Φ(1.96) = 0.975, because 95% lies between −1.96 and 1.96 and 2.5% lies above.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
