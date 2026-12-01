import { useMemo, useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import { genotypeCounts, phenotype, phenotypeCounts, probabilityProduct, punnett } from '../engines/genetics'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('punnett-squares')!

const MONO = ['AA', 'Aa', 'aa']
const DI = ['AABB', 'AABb', 'AaBB', 'AaBb', 'Aabb', 'aaBb', 'aabb']

function Chips({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="w-20 text-sm text-soft">{label}</span>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} className={`${btnSecondary} ${o === value ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => onChange(o)}>
          {o}
        </button>
      ))}
    </div>
  )
}

const label = (p: string) => p.replace(/dominant-1/g, 'A_').replace(/dominant-2/g, 'B_').replace(/recessive-1/g, 'aa').replace(/recessive-2/g, 'bb').replace(/dominant/g, 'dominant').replace(/ \+ /g, ', ')

export default function PunnettModule() {
  const [di, setDi] = useState(false)
  const [p1, setP1] = useState('Aa')
  const [p2, setP2] = useState('Aa')
  const sq = useMemo(() => punnett(p1, p2), [p1, p2])
  const gc = genotypeCounts(sq)
  const pc = phenotypeCounts(sq)
  const total = sq.cells.flat().length
  const set = (d: boolean) => {
    setDi(d)
    setP1(d ? 'AaBb' : 'Aa')
    setP2(d ? 'AaBb' : 'Aa')
  }
  const opts = di ? DI : MONO

  return (
    <ModuleShell meta={meta}>
      <Section title="Genes, alleles and what you inherit">
        <Prose>
          <p>
            Each gene comes in versions called <strong>alleles</strong>. You carry two copies of every gene, one from each parent. Using letters: a capital letter (A) is the <strong>dominant</strong> allele and a lowercase letter (a) is the <strong>recessive</strong> allele. A dominant allele shows up in the organism whenever it is present; a recessive one only shows when there is <em>no</em> dominant allele.
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Genotype</strong> is the allele pair: AA (homozygous dominant), Aa (heterozygous), aa (homozygous recessive).</li>
            <li><strong>Phenotype</strong> is the visible trait. AA and Aa look the same (dominant); only aa shows the recessive trait.</li>
            <li>Each parent passes on <strong>one</strong> allele per gene in each gamete (egg or sperm), at random. An Aa parent makes half A gametes and half a gametes.</li>
          </ul>
          <p>
            A <strong>Punnett square</strong> lists every possible gamete from one parent along the top, the other down the side, and fills each box with the resulting child. All boxes are equally likely, so counting boxes gives probabilities.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: cross two parents">
        <div className="mb-3 flex gap-2" role="group" aria-label="Number of genes">
          <button type="button" aria-pressed={!di} className={`${btnSecondary} ${!di ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => set(false)}>One gene</button>
          <button type="button" aria-pressed={di} className={`${btnSecondary} ${di ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => set(true)}>Two genes</button>
        </div>
        <Card>
          <div className="space-y-2">
            <Chips options={opts} value={p1} onChange={setP1} label="Parent 1" />
            <Chips options={opts} value={p2} onChange={setP2} label="Parent 2" />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="border-collapse text-center text-sm tabular-nums" aria-label="Punnett square">
              <thead>
                <tr>
                  <th className="p-1" />
                  {sq.colGametes.map((g, i) => <th key={i} className="border border-line-strong bg-brand-soft p-1.5 text-ink">{g}</th>)}
                </tr>
              </thead>
              <tbody>
                {sq.cells.map((row, i) => (
                  <tr key={i}>
                    <th className="border border-line-strong bg-brand-soft p-1.5 text-ink">{sq.rowGametes[i]}</th>
                    {row.map((g, j) => (
                      <td key={j} className={`border border-line-strong p-1.5 ${phenotype(g).includes('recessive') && !phenotype(g).includes('dominant') ? 'bg-warn-soft' : ''}`}>{g}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="text-sm font-semibold text-ink">Genotypes ({total} boxes)</h3>
              <ul className="mt-1 space-y-0.5 text-sm tabular-nums text-soft">
                {Object.entries(gc).sort().map(([g, n]) => (
                  <li key={g}>{g}: {n}/{total} = <strong className="text-ink">{((100 * n) / total).toFixed(1)}%</strong> (product rule: {(100 * probabilityProduct(p1, p2, g)).toFixed(1)}%)</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-ink">Phenotypes</h3>
              <ul className="mt-1 space-y-0.5 text-sm tabular-nums text-soft">
                {Object.entries(pc).sort((a, b) => b[1] - a[1]).map(([g, n]) => (
                  <li key={g}>{label(g)}: {n}/{total} = <strong className="text-ink">{((100 * n) / total).toFixed(1)}%</strong></li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">Ratio: {Object.values(pc).sort((a, b) => b - a).map((n) => (n * 16) / total).join(' : ')} {total !== 16 ? `(out of 16)` : ''}. Shaded boxes show the fully recessive phenotype.</p>
            </div>
          </div>
        </Card>
        <p className="mt-2 text-sm text-soft">Things to try: Aa × Aa gives the famous 3 : 1 phenotype ratio and 1 : 2 : 1 genotype ratio. Aa × aa (a “test cross”) gives 1 : 1 and shows whether a dominant-looking parent is hiding a recessive allele. In two genes, AaBb × AaBb gives 9 : 3 : 3 : 1.</p>
      </Section>

      <Section title="Shortcut: the product rule">
        <Prose>
          <p>
            You do not need a 16-box square for two genes. The genes are inherited independently, so <strong>multiply the single-gene probabilities</strong>. For AaBb × AaBb: P(aabb) = P(aa) × P(bb) = 1/4 × 1/4 = 1/16. P(shows both dominant traits) = 3/4 × 3/4 = 9/16. The table above prints the product-rule value next to each box count, and they always agree.
          </p>
        </Prose>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="Independent assortment">
            <p>Genes on different chromosomes are sorted into gametes independently. (Genes close together on the same chromosome are “linked” and break this rule, which is how gene maps are made.)</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Thinking a 3 : 1 ratio is guaranteed in every family (it is a probability: four children could all show the dominant trait). Mixing up genotype and phenotype ratios. Writing gametes with two alleles of the same gene (a gamete gets exactly one allele per gene). Forgetting that Aa and aA are the same genotype.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Two heterozygous (Aa) parents have a child. What is the probability (percent) that the child shows the recessive trait?</>}
            answer={25}
            hint="Only aa shows the recessive trait. How many of the four boxes?"
            explain={<>Aa × Aa gives AA, Aa, Aa, aa, so one box in four is aa: 25%.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>A plant with the dominant trait is crossed with a recessive (aa) plant. Half of the offspring show the recessive trait. What is the genotype of the dominant plant?</>}
            options={['AA', 'Aa', 'aa', 'It cannot be known']}
            answer={1}
            hint="If it were AA, every offspring would receive an A."
            explain={<>Aa × aa gives half Aa (dominant) and half aa (recessive). AA × aa would give only Aa offspring.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>In AaBb × AaBb, what fraction of offspring (out of 16) show the dominant trait for A and the recessive trait for B?</>}
            answer={3}
            hint="P(dominant A) = 3/4, P(bb) = 1/4. Multiply and convert to sixteenths."
            explain={<>3/4 × 1/4 = 3/16, so 3 out of 16.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>How many different gamete types can an AaBbCc individual make?</>}
            answer={8}
            hint="Each gene gives 2 choices, independently: 2 × 2 × 2."
            explain={<>2³ = 8 gametes: ABC, ABc, AbC, Abc, aBC, aBc, abC, abc.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
