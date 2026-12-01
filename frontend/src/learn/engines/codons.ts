// The genetic code and the effects of mutations.
const BASES = 'TCAG'
const AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG'

/** DNA-style codon (T not U) -> one-letter amino acid, '*' for stop. */
export const CODON_TABLE: Record<string, string> = (() => {
  const t: Record<string, string> = {}
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) t[BASES[i] + BASES[j] + BASES[k]] = AA[16 * i + 4 * j + k]
  return t
})()

export const AMINO_NAMES: Record<string, string> = {
  F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop',
}

const COMP: Record<string, string> = { A: 'T', T: 'A', G: 'C', C: 'G' }
/** Complementary DNA strand (same 5'->3' reading is not needed here: simple base pairing). */
export const complement = (dna: string) => [...dna].map((b) => COMP[b]).join('')
/** mRNA made from a template strand: complement with U in place of T. */
export const transcribe = (template: string) => complement(template).replace(/T/g, 'U')
/** mRNA that has the same sequence as the coding strand, with U for T. */
export const mrnaFromCoding = (coding: string) => coding.replace(/T/g, 'U')

export const codonsOf = (seq: string): string[] => {
  const out: string[] = []
  for (let i = 0; i + 3 <= seq.length; i += 3) out.push(seq.slice(i, i + 3))
  return out
}

/** Translate a coding-strand DNA sequence from its start codon until a stop codon. */
export function translate(coding: string, fromStart = true): { protein: string; stopped: boolean; codons: string[] } {
  let s = coding
  if (fromStart) {
    const i = s.indexOf('ATG')
    if (i < 0) return { protein: '', stopped: false, codons: [] }
    s = s.slice(i)
  }
  let protein = ''
  const used: string[] = []
  for (const c of codonsOf(s)) {
    const aa = CODON_TABLE[c]
    used.push(c)
    if (aa === '*') return { protein, stopped: true, codons: used }
    protein += aa
  }
  return { protein, stopped: false, codons: used }
}

export type MutationKind = 'none' | 'silent' | 'missense' | 'nonsense' | 'frameshift'

export function substitute(seq: string, pos: number, base: string): string {
  return seq.slice(0, pos) + base + seq.slice(pos + 1)
}
export const insert = (seq: string, pos: number, bases: string) => seq.slice(0, pos) + bases + seq.slice(pos)
export const remove = (seq: string, pos: number, n = 1) => seq.slice(0, pos) + seq.slice(pos + n)

/** Classify the effect of changing `before` into `after`, both starting at the start codon. */
export function classify(before: string, after: string): MutationKind {
  if (before === after) return 'none'
  if (before.length !== after.length || (before.length - after.length) % 3 !== 0) {
    const a = translate(before, false).protein
    const b = translate(after, false).protein
    if ((before.length - after.length) % 3 === 0 && before.length !== after.length) return a === b ? 'silent' : 'missense'
    return a === b ? 'silent' : 'frameshift'
  }
  const a = translate(before, false)
  const b = translate(after, false)
  if (a.protein === b.protein && a.stopped === b.stopped) return 'silent'
  if (b.stopped && b.protein.length < a.protein.length) return 'nonsense'
  return 'missense'
}
