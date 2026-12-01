import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { alleleFreqFromCounts, chiSquare, genotypeFreqs, selectionTrajectory } from '../engines/hardyweinberg'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('hardy-weinberg')!
const pct = (p: number) => `${(100 * p).toFixed(1)}%`

export default function HardyWeinbergModule() {
  const [q, setQ] = useState(0.3)
  const p = 1 - q
  const f = genotypeFreqs(q)
  const [n, setN] = useState({ AA: 360, Aa: 480, aa: 160 })
  const chi = chiSquare(n)
  const ob = alleleFreqFromCounts(n)
  const [q0, setQ0] = useState(0.5)
  const [s, setS] = useState(0.5)
  const traj = selectionTrajectory(q0, s, 40)

  return (
    <ModuleShell meta={meta}>
      <Section title="Is a population evolving?">
        <Prose>
          <p>
            Evolution, at its simplest, is a change in the <strong>allele frequencies</strong> of a population over generations. To know if a population is changing you need a reference point: what would the genotype frequencies look like if <em>nothing</em> were happening? That is the <strong>Hardy–Weinberg equilibrium</strong>.
          </p>
          <p>
            For a gene with two alleles, let <strong>p</strong> = frequency of allele A and <strong>q</strong> = frequency of allele a, so p + q = 1. With random mating, offspring genotypes follow the Punnett-square logic applied to the whole gene pool:
          </p>
          <p className="text-ink">p² + 2pq + q² = 1, where p² = AA, 2pq = Aa, q² = aa</p>
          <p>
            The equilibrium holds only if there is: random mating, no mutation, no migration, no natural selection, and a very large population (no genetic drift). If a real population departs from these frequencies, one of those assumptions is being broken, and that is evidence of evolution.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: from allele to genotype frequencies">
        <Card>
          <Slider label="Frequency of recessive allele q" value={q} min={0} max={1} step={0.01} onChange={setQ} width="w-64" format={(v) => v.toFixed(2)} />
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-2">
            <Plot xDomain={[0, 1]} yDomain={[0, 1]} height={260} label="Genotype frequencies against q">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((x) => (1 - x) ** 2, x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <path d={curvePath((x) => 2 * x * (1 - x), x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-ok" />
                  <path d={curvePath((x) => x * x, x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  <line x1={sx(q)} x2={sx(q)} y1={sy(0)} y2={sy(1)} strokeDasharray="4 4" className="stroke-muted" />
                  <circle cx={sx(q)} cy={sy(f.AA)} r="5" className="fill-brand" />
                  <circle cx={sx(q)} cy={sy(f.Aa)} r="5" className="fill-ok" />
                  <circle cx={sx(q)} cy={sy(f.aa)} r="5" className="fill-warn" />
                </>
              )}
            </Plot>
            <div className="space-y-1 text-sm tabular-nums text-soft">
              <p>p = 1 − q = <strong className="text-ink">{fmt(p, 3)}</strong></p>
              <p><span className="text-brand">■</span> AA = p² = <strong className="text-ink">{pct(f.AA)}</strong></p>
              <p><span className="text-ok">■</span> Aa = 2pq = <strong className="text-ink">{pct(f.Aa)}</strong></p>
              <p><span className="text-warn">■</span> aa = q² = <strong className="text-ink">{pct(f.aa)}</strong></p>
              <p className="pt-2 text-xs text-muted">Heterozygotes (2pq) peak at 50% when p = q = 0.5. When an allele is rare, most copies hide in heterozygotes: if q = 0.1, only 1% are aa but 18% are carriers.</p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Working backwards from the data">
        <Prose>
          <p>
            Usually you only see the recessive <em>phenotype</em> (aa). If 1 in 2500 people has a recessive disorder, then q² = 1/2500 = 0.0004, so <strong>q = √0.0004 = 0.02</strong>, p = 0.98, and the carrier frequency is 2pq = 2(0.98)(0.02) ≈ <strong>3.9%</strong>, about 1 in 26. This is why recessive diseases are rare but carriers are not.
          </p>
          <p>
            To test whether a sample is at equilibrium, calculate q from the allele counts, compute the expected genotype numbers, and compare with the observed ones using the <strong>chi-square</strong> statistic χ² = Σ (observed − expected)²/expected. With 1 degree of freedom, χ² above 3.84 means the difference is larger than chance would usually produce (p &lt; 0.05).
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Observed AA" value={n.AA} min={0} max={1000} step={10} onChange={(v) => setN({ ...n, AA: v })} width="w-44" />
            <Slider label="Observed Aa" value={n.Aa} min={0} max={1000} step={10} onChange={(v) => setN({ ...n, Aa: v })} width="w-44" />
            <Slider label="Observed aa" value={n.aa} min={0} max={1000} step={10} onChange={(v) => setN({ ...n, aa: v })} width="w-44" />
          </div>
          {n.AA + n.Aa + n.aa > 0 && (
            <>
              <table className="mt-3 w-full max-w-xl border-collapse text-sm tabular-nums">
                <thead><tr className="border-b border-line-strong text-left text-ink"><th className="py-1.5" /><th>AA</th><th>Aa</th><th>aa</th></tr></thead>
                <tbody className="text-soft">
                  <tr className="border-b border-line"><td className="py-1.5 text-ink">Observed</td><td>{n.AA}</td><td>{n.Aa}</td><td>{n.aa}</td></tr>
                  <tr><td className="py-1.5 text-ink">Expected</td><td>{fmt(chi.expected.AA, 4)}</td><td>{fmt(chi.expected.Aa, 4)}</td><td>{fmt(chi.expected.aa, 4)}</td></tr>
                </tbody>
              </table>
              <p className="mt-2 text-sm tabular-nums text-soft" aria-live="polite">
                q = {fmt(ob.q, 3)}. χ² = <strong className="text-ink">{fmt(chi.chi, 4)}</strong> → {chi.significant ? 'significantly different from Hardy–Weinberg expectations: something is acting on this population (e.g. selection, non-random mating).' : 'consistent with Hardy–Weinberg equilibrium.'}
              </p>
              <p className="text-xs text-muted">The default 360 / 480 / 160 is exactly in equilibrium (q = 0.4). Try removing the heterozygotes to see inbreeding.</p>
            </>
          )}
        </Card>
      </Section>

      <Section title="When the assumptions fail: selection">
        <Prose>
          <p>
            Suppose individuals with genotype aa have fitness 1 − s (they leave fewer offspring). Each generation the frequency of the recessive allele drops, but gradually, because the allele is hidden in heterozygotes where selection cannot see it. After one generation: q′ = q(1 − sq)/(1 − sq²).
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Starting q" value={q0} min={0.05} max={0.95} step={0.05} onChange={setQ0} width="w-44" />
            <Slider label="Selection s against aa" value={s} min={0} max={1} step={0.05} onChange={setS} width="w-44" />
          </div>
          <Plot xDomain={[0, 40]} yDomain={[0, 1]} height={230} label="Allele frequency q over 40 generations">
            {({ sx, sy }) => <path d={traj.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)} ${sy(v).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />}
          </Plot>
          <p className="mt-1 text-sm tabular-nums text-soft">q after 10 generations: {fmt(traj[10], 3)}; after 40: {fmt(traj[40], 3)}. With s = 0 nothing changes (equilibrium). Even with s = 1 (aa never reproduces) a rare recessive allele disappears slowly.</p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Mixing up q (allele frequency) with q² (frequency of the aa genotype). Assuming the recessive allele is rare just because the phenotype is rare, or that dominant alleles are common (dominance has nothing to do with frequency). Forgetting that p² + 2pq + q² = 1 only applies at equilibrium. Using chi-square with percentages rather than counts.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>In a population at equilibrium, q = 0.2. What percent are heterozygous carriers (Aa)?</>}
            answer={32}
            hint="2pq with p = 0.8."
            explain={<>2 × 0.8 × 0.2 = 0.32 = 32%.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>1 in 10,000 babies has a recessive disorder. What is the allele frequency q of the disease allele?</>}
            answer={0.01}
            tolerance={0.0005}
            hint="q² = 0.0001."
            explain={<>q = √0.0001 = 0.01. About 2% of people are carriers (2pq ≈ 0.0198).</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Which of these is NOT an assumption of Hardy–Weinberg equilibrium?</>}
            options={['Random mating', 'No natural selection', 'A small, isolated population', 'No mutation or migration']}
            answer={2}
            hint="Which condition would allow genetic drift?"
            explain={<>The population must be very large. Small populations experience random drift in allele frequencies.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>A sample has 36 AA, 48 Aa and 16 aa individuals. What is the frequency of allele a?</>}
            answer={0.4}
            tolerance={0.005}
            hint="Count alleles: each aa has two a, each Aa has one. Divide by 200."
            explain={<>a alleles = 2(16) + 48 = 80 out of 200 total alleles: q = 0.40.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
