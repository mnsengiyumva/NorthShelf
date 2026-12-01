import { useMemo, useState } from 'react'
import { btnPrimary, btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { expectedHet, rng, run } from '../engines/drift'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('genetic-drift')!
const GENS = 100
const LINES = 12

export default function DriftModule() {
  const [N, setN] = useState(20)
  const [p0, setP0] = useState(0.5)
  const [seed, setSeed] = useState(1)
  const sims = useMemo(() => {
    const r = rng(seed * 7919)
    return Array.from({ length: LINES }, () => run(N, p0, GENS, r))
  }, [N, p0, seed])
  const fixed = sims.filter((t) => t[GENS] === 1).length
  const lost = sims.filter((t) => t[GENS] === 0).length
  const meanHet = sims.reduce((s, t) => s + 2 * t[GENS] * (1 - t[GENS]), 0) / LINES
  const H0 = 2 * p0 * (1 - p0)

  return (
    <ModuleShell meta={meta}>
      <Section title="Evolution without natural selection">
        <Prose>
          <p>
            Natural selection is not the only way allele frequencies change. Every generation, the next generation’s genes are a <strong>random sample</strong> of the parents’ genes, just as a handful of coin tosses is rarely exactly half heads. This chance change is <strong>genetic drift</strong>. It acts on every population, but it is strong only when the population is small.
          </p>
          <p>
            The standard model is the <strong>Wright–Fisher model</strong>: a population of N diploid individuals has 2N gene copies. To make the next generation, draw 2N copies at random (with replacement) from the current gene pool. If the allele has frequency p now, the number in the next generation is Binomial(2N, p). So the frequency is unbiased (it stays p on average) but fluctuates with variance p(1 − p)/(2N): smaller N, bigger swings.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: twelve populations, one starting frequency">
        <Card>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Slider label="Population size N" value={N} min={5} max={200} onChange={setN} width="w-48" />
            <Slider label="Starting frequency p₀" value={p0} min={0.1} max={0.9} step={0.05} onChange={setP0} width="w-48" format={(v) => v.toFixed(2)} />
            <button type="button" className={btnPrimary} onClick={() => setSeed(seed + 1)}>Re-run</button>
            <button type="button" className={btnSecondary} onClick={() => setN(5)}>Tiny (N = 5)</button>
            <button type="button" className={btnSecondary} onClick={() => setN(200)}>Large (N = 200)</button>
          </div>
          <div className="mt-3">
            <Plot xDomain={[0, GENS]} yDomain={[0, 1]} height={300} label="Allele frequency over 100 generations in twelve simulated populations">
              {({ sx, sy }) => (
                <>
                  {sims.map((t, i) => <path key={i} d={t.map((v, g) => `${g ? 'L' : 'M'}${sx(g).toFixed(1)} ${sy(v).toFixed(1)}`).join('')} fill="none" strokeWidth="1.8" className="stroke-brand" opacity="0.65" />)}
                  <line x1={sx(0)} x2={sx(GENS)} y1={sy(p0)} y2={sy(p0)} strokeDasharray="5 4" className="stroke-warn" />
                </>
              )}
            </Plot>
            <p className="text-xs text-muted">Each line is one population started at the dashed frequency. Lines that reach 0 or 1 stay there: the allele is lost or fixed.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-3" aria-live="polite">
            <p>Fixed (p = 1): <strong className="text-ink">{fixed}</strong> of {LINES}</p>
            <p>Lost (p = 0): <strong className="text-ink">{lost}</strong> of {LINES}</p>
            <p>Still segregating: <strong className="text-ink">{LINES - fixed - lost}</strong></p>
            <p className="sm:col-span-3">Mean heterozygosity 2p(1 − p) after {GENS} generations: <strong className="text-ink">{fmt(meanHet, 3)}</strong>; theory: H₀(1 − 1/2N)<sup>t</sup> = {fmt(expectedHet(H0, N, GENS), 3)} (small samples vary; press Re-run).</p>
          </div>
        </Card>
      </Section>

      <Section title="Three predictions of drift">
        <div className="grid gap-4 md:grid-cols-3">
          <Note title="1. Variation is lost">
            <p>Eventually every neutral allele is either lost or fixed. Heterozygosity (genetic diversity) declines each generation by a factor of (1 − 1/2N), so small populations lose diversity much faster. This is why small endangered populations are at risk, and why inbreeding problems appear.</p>
          </Note>
          <Note title="2. The chance of fixing equals the starting frequency">
            <p>An allele starting at p₀ = 0.3 has a 30% chance of eventually taking over and a 70% chance of disappearing, regardless of N. Drift is blind: it does not favour either allele, it only moves the population around randomly until the boundary.</p>
          </Note>
          <Note title="3. Populations diverge">
            <p>Identical populations separated from each other drift apart purely by chance, so after a while they differ even though no selection acted. Bottlenecks and founder effects are drift at extreme: a few survivors carry a random sample of the original genes.</p>
          </Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>Thinking drift favours the “fitter” allele (that is selection). Thinking large populations are immune (drift is only weaker, 1/2N, not absent). Expecting every run to behave like the average (any single population is a random walk; predictions hold for many populations). Confusing N, the number of individuals, with 2N, the number of gene copies.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>A neutral allele has frequency 0.2 in a population. What is the probability (as a percent) that it will eventually be fixed?</>} answer={20} hint="For neutral alleles the fixation probability equals the current frequency." explain={<>20%. Drift has no preference: the chance of fixation is the frequency.</>} />
          <NumberQuestion number={2} prompt={<>N = 50. By what factor does heterozygosity fall each generation? (three decimals)</>} answer={0.99} tolerance={0.001} hint="1 − 1/(2N) with 2N = 100." explain={<>1 − 1/100 = 0.99. Over 100 generations that is 0.99¹⁰⁰ ≈ 0.37 of the original.</>} />
          <ChoiceQuestion number={3} prompt={<>Which population will show the strongest drift?</>} options={['N = 10', 'N = 100', 'N = 10 000', 'Drift is the same in all']} answer={0} hint="Sampling error is largest with the smallest sample." explain={<>Variance in allele frequency is p(1 − p)/2N, so the smallest population fluctuates the most.</>} />
          <ChoiceQuestion number={4} prompt={<>A storm kills most of an island’s beetles, and the survivors by chance carry mostly green alleles. This is an example of…</>} options={['Natural selection for green', 'A population bottleneck (drift)', 'Gene flow', 'Mutation']} answer={1} hint="Was green favoured, or just lucky?" explain={<>Survival was random with respect to colour, so it is drift: a bottleneck that leaves a random sample of genes.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
