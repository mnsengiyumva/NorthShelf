import { useMemo, useState } from 'react'
import { btnPrimary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { exponentialSample, mean, meanInterval, rng, sampleSize, stdev, tQuantile } from '../engines/interval'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('confidence-intervals')!

export default function ConfidenceIntervalsModule() {
  const [n, setN] = useState(10)
  const [level, setLevel] = useState(0.95)
  const [useT, setUseT] = useState(true)
  const [seed, setSeed] = useState(7)
  const trueMean = 1 // exponential population with mean 1
  const trials = useMemo(() => {
    const r = rng(seed * 7919)
    return Array.from({ length: 60 }, () => {
      const xs = Array.from({ length: n }, () => exponentialSample(r, trueMean))
      const ci = meanInterval(mean(xs), stdev(xs), n, level, useT)
      return { m: mean(xs), ...ci, hit: ci.lo <= trueMean && trueMean <= ci.hi }
    })
  }, [n, level, useT, seed])
  const hits = trials.filter((t) => t.hit).length
  const lo = Math.min(...trials.map((t) => t.lo), 0)
  const hi = Math.max(...trials.map((t) => t.hi), 2)
  const [sig, setSig] = useState(15)
  const [E, setE] = useState(2)

  return (
    <ModuleShell meta={meta}>
      <Section title="From a sample to a statement about a population">
        <Prose>
          <p>
            We rarely know a population mean μ. We take a sample of size n and compute the sample mean x̄ and standard deviation s. By the <strong>central limit theorem</strong>, x̄ is approximately normal around μ with standard error σ/√n, even when the population is skewed, once n is moderate. A <strong>confidence interval</strong> turns that into a range:
          </p>
          <p className="text-ink">x̄ ± t* · s/√n, with t* from the t-distribution with n − 1 degrees of freedom</p>
          <p>
            Because σ is replaced by the estimate s, the standardised statistic follows a t distribution (heavier tails than the normal), and the interval widens for small n. As n grows, t* approaches the normal critical value z* (1.96 for 95%).
          </p>
          <p>
            <strong>Interpretation, carefully:</strong> “95% confidence” is a statement about the <em>procedure</em>. Over many repeated samples, 95% of the intervals so built contain the fixed true μ. It does <em>not</em> mean there is a 95% probability that μ lies in this particular computed interval (μ is fixed; the interval is what is random before sampling).
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: 60 intervals from a skewed population">
        <Card>
          <p className="mb-2 text-sm text-soft">The population is exponential with true mean 1 (strongly right-skewed). Each horizontal bar is a confidence interval from a fresh sample.</p>
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <Slider label="Sample size n" value={n} min={3} max={100} onChange={setN} width="w-44" />
            <Slider label="Confidence level" value={level} min={0.8} max={0.99} step={0.01} onChange={setLevel} width="w-44" format={(v) => `${Math.round(v * 100)}%`} />
            <label className="flex items-center gap-2 text-sm text-soft"><input type="checkbox" checked={useT} onChange={(e) => setUseT(e.target.checked)} /> Use t (unchecked: z)</label>
            <button type="button" className={btnPrimary} onClick={() => setSeed((x) => x + 1)}>Draw 60 new samples</button>
          </div>
          <div className="mt-3">
            <Plot xDomain={[lo, hi]} yDomain={[0, 61]} height={380} label="Sixty confidence intervals and the true mean">
              {({ sx, sy }) => (
                <>
                  <line x1={sx(trueMean)} x2={sx(trueMean)} y1={sy(0)} y2={sy(61)} strokeWidth="1.5" strokeDasharray="5 4" className="stroke-ok" />
                  {trials.map((t, i) => (
                    <g key={i}>
                      <line x1={sx(t.lo)} x2={sx(t.hi)} y1={sy(i + 1)} y2={sy(i + 1)} strokeWidth="2.5" className={t.hit ? 'stroke-brand' : 'stroke-warn'} />
                      <circle cx={sx(t.m)} cy={sy(i + 1)} r="2.2" className={t.hit ? 'fill-brand' : 'fill-warn'} />
                    </g>
                  ))}
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Blue intervals contain the true mean (green dashed line); orange ones miss it.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Captured the truth: <strong className="text-ink">{hits} / 60</strong> = {fmt((100 * hits) / 60, 3)}% (target {Math.round(level * 100)}%)</p>
            <p>Critical value used: {useT ? `t* (df = ${n - 1}) = ${fmt(tQuantile(1 - (1 - level) / 2, n - 1), 4)}` : 'z*'}; mean width ≈ {fmt(mean(trials.map((t) => t.hi - t.lo)), 3)}</p>
          </div>
          <p className="mt-2 text-sm text-soft">Try n = 3 with “z” instead of “t”: the coverage falls well below the claimed level, because s is a poor estimate of σ in tiny samples. With “t” it recovers (though a skewed population still makes small-n coverage a bit low). At n = 100 the two methods agree.</p>
        </Card>
      </Section>

      <Section title="How big a sample do I need?">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Population σ (say, minutes)" value={sig} min={1} max={60} onChange={setSig} width="w-44" />
            <Slider label="Desired margin of error E" value={E} min={0.5} max={10} step={0.5} onChange={setE} width="w-44" format={(v) => v.toFixed(1)} />
          </div>
          <p className="mt-2 text-sm tabular-nums text-soft">Setting z*·σ/√n = E gives n = (z*σ/E)². At {Math.round(level * 100)}%: n = <strong className="text-ink">{sampleSize(sig, E, level)}</strong>. Halving E quadruples n: precision is expensive.</p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn"><p>Saying “there is a 95% chance μ is in my interval”. Treating the interval as the range where 95% of individual values fall (that is a prediction interval, much wider). Using z when σ is unknown and n is small. Computing the interval for tiny, strongly skewed samples without thinking (the CLT needs more data the more skewed the population). Expecting a bigger n to fix a biased sample: it only shrinks the random error, not the bias.</p></Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A sample of n = 36 has x̄ = 50 and s = 12. Using z* = 1.96, what is the margin of error (nearest tenth)?</>} answer={3.9} tolerance={0.05} hint="E = z* s/√n = 1.96 × 12/6." explain={<>1.96 × 2 = 3.92 ≈ 3.9, so the interval is 50 ± 3.9.</>} />
          <ChoiceQuestion number={2} prompt={<>If you want a narrower 95% interval without changing the confidence level, you should…</>} options={['Use a smaller sample', 'Use a larger sample', 'Use z instead of t', 'Compute the interval twice']} answer={1} hint="Standard error is σ/√n." explain={<>A larger n shrinks the standard error, so the interval narrows (E ∝ 1/√n).</>} />
          <NumberQuestion number={3} prompt={<>σ = 20 and you want E = 4 at 95% confidence (z* = 1.96). What sample size is needed?</>} answer={97} tolerance={1} hint="n = (z*σ/E)² = (1.96 × 20/4)²." explain={<>(9.8)² = 96.04, rounded up to 97.</>} />
          <ChoiceQuestion number={4} prompt={<>What does “95% confidence” mean?</>} options={['There is a 95% probability μ is in this interval', '95% of data values lie in the interval', 'Intervals built this way capture μ in 95% of repeated samples', 'The sample mean is correct 95% of the time']} answer={2} hint="It describes the method, not one interval." explain={<>The probability statement is about the procedure over repeated sampling; μ is fixed and this interval either contains it or does not.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
