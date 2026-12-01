import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion } from '../components/Questions'
import { AMINO_NAMES, classify, CODON_TABLE, codonsOf, insert, mrnaFromCoding, remove, substitute, translate } from '../engines/codons'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('protein-synthesis')!

const GENES: Record<string, { label: string; seq: string; note: string }> = {
  beta: { label: 'Haemoglobin β (start)', seq: 'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCTAA', note: 'The real start of the β-globin gene. The 6th codon after the start (GAG, Glu), mutated to GTG (Val), causes sickle-cell disease.' },
  short: { label: 'A short example gene', seq: 'ATGGAAGTGAAATTTGGCTAA', note: 'Met–Glu–Val–Lys–Phe–Gly then a stop codon.' },
}

const tone = (k: string) => (k === 'none' ? 'text-soft' : k === 'silent' ? 'text-ok' : k === 'missense' ? 'text-warn' : 'text-warn')
const EXPLAIN: Record<string, string> = {
  none: 'No change.',
  silent: 'Silent: the new codon still codes for the same amino acid (the genetic code is redundant), so the protein is unchanged.',
  missense: 'Missense: one amino acid is swapped for another. The effect ranges from none to severe.',
  nonsense: 'Nonsense: a stop codon appears early, so the protein is cut short.',
  frameshift: 'Frameshift: inserting or deleting bases that are not a multiple of 3 shifts every codon downstream, usually scrambling the protein and often creating a premature stop.',
}

export default function ProteinModule() {
  const [gid, setGid] = useState('beta')
  const [seq, setSeq] = useState(GENES.beta.seq)
  const [pos, setPos] = useState(0)
  const orig = GENES[gid].seq
  const cod = codonsOf(seq)
  const mrna = mrnaFromCoding(seq)
  const res = translate(seq, false)
  const kind = classify(orig, seq)
  const origRes = translate(orig, false)
  const choose = (id: string) => { setGid(id); setSeq(GENES[id].seq); setPos(0) }
  const bases = ['A', 'C', 'G', 'T']

  return (
    <ModuleShell meta={meta}>
      <Section title="From DNA to protein">
        <Prose>
          <p>
            A gene is a stretch of DNA that is a recipe for a protein. Cells follow it in two steps, the “central dogma”:
          </p>
          <ol className="list-decimal space-y-1 pl-5">
            <li><strong>Transcription</strong> (in the nucleus): an enzyme, RNA polymerase, reads one DNA strand (the <em>template</em>) and builds a matching <strong>messenger RNA</strong> (mRNA). RNA uses <strong>U</strong> (uracil) instead of T. The mRNA has the same sequence as the <em>coding</em> strand, with U in place of T.</li>
            <li><strong>Translation</strong> (at a ribosome): the ribosome reads the mRNA <strong>three bases at a time</strong>. Each triplet, a <strong>codon</strong>, specifies one amino acid, delivered by a transfer RNA (tRNA). Amino acids are joined into a chain that folds into the protein.</li>
          </ol>
          <p>
            Four bases give 4³ = 64 possible codons for just 20 amino acids. So the code is <strong>redundant</strong>: most amino acids have several codons (leucine has six). AUG is the <strong>start</strong> codon (also methionine), and UAA, UAG and UGA are <strong>stop</strong> codons that end the chain.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: read a gene and mutate it">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Gene">
          {Object.entries(GENES).map(([id, g]) => (
            <button key={id} type="button" aria-pressed={id === gid} className={`${btnSecondary} ${id === gid ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => choose(id)}>
              {g.label}
            </button>
          ))}
        </div>
        <p className="mb-3 text-sm text-soft">{GENES[gid].note}</p>
        <Card>
          <h3 className="text-sm font-semibold text-ink">Coding strand → mRNA → codons → amino acids</h3>
          <div className="mt-2 overflow-x-auto">
            <div className="flex w-max gap-1.5 pb-1">
              {cod.map((c, i) => {
                const aa = CODON_TABLE[c] ?? '?'
                const stop = aa === '*'
                const changed = orig.slice(i * 3, i * 3 + 3) !== c
                return (
                  <div key={i} className={`w-[3.2rem] rounded-md border p-1 text-center text-xs ${stop ? 'border-warn bg-warn-soft' : changed ? 'border-brand bg-brand-soft' : 'border-line-strong'}`}>
                    <div className="tabular-nums text-muted">{c}</div>
                    <div className="tabular-nums text-ink">{c.replace(/T/g, 'U')}</div>
                    <div className="mt-0.5 font-semibold text-ink">{AMINO_NAMES[aa]}</div>
                  </div>
                )
              })}
            </div>
          </div>
          <p className="mt-2 break-all text-xs tabular-nums text-muted">mRNA: {mrna}</p>
          <p className="mt-2 text-sm text-soft">
            Protein: <strong className="text-ink">{res.protein || '(none)'}</strong> {res.stopped ? '(ends at a stop codon)' : '(no stop codon reached)'} · length {res.protein.length} amino acids
            {kind !== 'none' && <> · original: <span className="tabular-nums">{origRes.protein}</span></>}
          </p>
          <p className={`mt-1 text-sm font-semibold ${tone(kind)}`} aria-live="polite">{EXPLAIN[kind]}</p>

          <div className="mt-4 space-y-2 border-t border-line pt-3">
            <h3 className="text-sm font-semibold text-ink">Mutate it</h3>
            <label className="flex flex-wrap items-center gap-2 text-sm text-soft">
              Position (base number):
              <input type="range" min={1} max={seq.length} value={pos + 1} onChange={(e) => setPos(Math.min(+e.target.value - 1, seq.length - 1))} className="w-56" aria-label="Base position" />
              <span className="tabular-nums text-ink">{Math.min(pos, seq.length - 1) + 1} (codon {Math.floor(Math.min(pos, seq.length - 1) / 3) + 1}, base “{seq[Math.min(pos, seq.length - 1)]}”)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {bases.map((b) => (
                <button key={b} type="button" className={btnSecondary} onClick={() => setSeq(substitute(seq, Math.min(pos, seq.length - 1), b))}>Change to {b}</button>
              ))}
              <button type="button" className={btnSecondary} onClick={() => setSeq(insert(seq, Math.min(pos, seq.length), 'C'))}>Insert a C here</button>
              <button type="button" className={btnSecondary} onClick={() => setSeq(insert(seq, Math.min(pos, seq.length), 'CCC'))}>Insert CCC here</button>
              <button type="button" className={btnSecondary} onClick={() => setSeq(remove(seq, Math.min(pos, seq.length - 1), 1))}>Delete this base</button>
              <button type="button" className={btnSecondary} onClick={() => { setSeq(orig); setPos(0) }}>Reset</button>
            </div>
            <p className="text-xs text-muted">Try the sickle-cell change in the haemoglobin gene: choose base 20 and change it to T (the codon GAG becomes GTG, Glu becomes Val). Then reset and try base 21 changed to A: GAG becomes GAA, still Glu, a silent change.</p>
          </div>
        </Card>
      </Section>

      <Section title="Types of mutation">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Silent"><p>The codon changes but the amino acid does not, because several codons share an amino acid (usually they differ in the third base). No effect on the protein.</p></Note>
          <Note title="Missense"><p>A different amino acid is made. Sickle-cell disease is a single missense change (Glu → Val) that makes haemoglobin clump under low oxygen.</p></Note>
          <Note title="Nonsense"><p>A codon becomes a stop codon, so the protein is truncated and usually non-functional.</p></Note>
          <Note title="Frameshift" tone="warn"><p>Inserting or deleting 1 or 2 bases (any number not divisible by 3) changes how every later codon is grouped. Inserting exactly 3 bases adds one amino acid but keeps the rest correct.</p></Note>
        </div>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Using T in mRNA (it is U). Reading from the wrong strand: the mRNA matches the coding strand but is <em>complementary</em> to the template strand. Counting two bases per codon, or forgetting the reading frame starts at AUG. Thinking every mutation harms the protein (many are silent).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>A DNA template strand reads 3′-TACGGT-5′. What is the mRNA?</>}
            options={['AUGCCA', 'ATGCCA', 'UACGGU', 'TACGGT']}
            answer={0}
            hint="Pair each base: T→A, A→U, C→G, G→C."
            explain={<>Complementary pairing with U in place of T: TAC → AUG, GGT → CCA. The result is AUGCCA.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>The mRNA codon GAA (Glu) mutates to GAG. This is a…</>}
            options={['Silent mutation', 'Missense mutation', 'Nonsense mutation', 'Frameshift']}
            answer={0}
            hint="Look up GAG in the code: what amino acid?"
            explain={<>GAA and GAG both code for glutamic acid, so the protein is unchanged: silent.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Which of these is the most damaging?</>}
            options={['A silent substitution', 'Deleting one base near the start of the gene', 'Inserting three bases in the middle', 'Changing the third base of a codon to another base for the same amino acid']}
            answer={1}
            hint="Which one shifts the reading frame for the whole rest of the gene?"
            explain={<>Deleting one base is a frameshift: every codon after it is read in the wrong groups. Silent changes do nothing and a 3-base insertion only adds one amino acid.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>How many different codons are there in the genetic code, and how many stop translation?</>}
            options={['20 codons, 1 stop', '64 codons, 3 stop', '61 codons, 3 stop', '64 codons, 20 stop']}
            answer={1}
            hint="Three bases, four choices each."
            explain={<>4 × 4 × 4 = 64 codons: 61 specify amino acids (including the start codon AUG) and 3 are stop codons.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
