import { describe, expect, it } from 'vitest'
import { classify, CODON_TABLE, codonsOf, insert, mrnaFromCoding, remove, substitute, transcribe, translate } from './codons'

describe('genetic code', () => {
  it('has 64 codons: 61 sense, 3 stop, 20 amino acids', () => {
    const vals = Object.values(CODON_TABLE)
    expect(vals).toHaveLength(64)
    expect(vals.filter((v) => v === '*')).toHaveLength(3)
    expect(new Set(vals.filter((v) => v !== '*')).size).toBe(20)
  })
  it('known codons', () => {
    expect(CODON_TABLE.ATG).toBe('M')
    expect(CODON_TABLE.TGG).toBe('W')
    expect(CODON_TABLE.TAA).toBe('*')
    expect(CODON_TABLE.TAG).toBe('*')
    expect(CODON_TABLE.TGA).toBe('*')
    expect(CODON_TABLE.GAA).toBe('E')
    expect(CODON_TABLE.GTG).toBe('V')
    expect(CODON_TABLE.AAA).toBe('K')
    expect(CODON_TABLE.TTT).toBe('F')
    expect(CODON_TABLE.GGC).toBe('G')
  })
  it('amino acid counts match the standard code', () => {
    const count = (a: string) => Object.values(CODON_TABLE).filter((v) => v === a).length
    expect(count('L')).toBe(6)
    expect(count('S')).toBe(6)
    expect(count('R')).toBe(6)
    expect(count('M')).toBe(1)
    expect(count('W')).toBe(1)
    expect(count('I')).toBe(3)
  })
  it('transcription: template strand TAC -> mRNA AUG', () => {
    expect(transcribe('TACGGT')).toBe('AUGCCA')
    expect(mrnaFromCoding('ATGGCT')).toBe('AUGGCU')
  })
  it('translates from the first ATG to the stop codon', () => {
    const r = translate('CCATGGCTGAATTTTAAGG')
    expect(r.protein).toBe('MAEF')
    expect(r.stopped).toBe(true)
    expect(codonsOf('ATGGCTGA')).toEqual(['ATG', 'GCT'])
  })
  it('classifies mutations', () => {
    const gene = 'ATGGAAGTGAAATAA' // M E V K stop
    expect(classify(gene, gene)).toBe('none')
    expect(classify(gene, substitute(gene, 5, 'G'))).toBe('silent') // GAA -> GAG, still Glu
    expect(classify(gene, substitute(gene, 7, 'A'))).toBe('missense') // GTG -> GAG: Val -> Glu (sickle cell mutation)
    expect(classify(gene, substitute(gene, 3, 'T'))).toBe('nonsense') // GAA -> TAA stop
    expect(classify(gene, insert(gene, 4, 'C'))).toBe('frameshift')
    expect(classify(gene, remove(gene, 4, 1))).toBe('frameshift')
  })
  it('a frameshift changes everything downstream, but a 3-base insertion only adds one amino acid', () => {
    const gene = 'ATGGAAGTGAAATAA'
    expect(translate(insert(gene, 4, 'C')).protein).not.toBe('MEVK')
    expect(translate(insert(gene, 6, 'GGG')).protein).toBe('MEGVK')
  })
})
