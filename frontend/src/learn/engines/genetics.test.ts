import { describe, expect, it } from 'vitest'
import { gametes, genePairs, genotypeCounts, normalise, phenotype, phenotypeCounts, probabilityProduct, punnett } from './genetics'

describe('genetics', () => {
  it('gametes of a hybrid', () => {
    expect(gametes('Aa').sort()).toEqual(['A', 'a'])
    expect(gametes('AaBb').sort()).toEqual(['AB', 'Ab', 'aB', 'ab'])
    expect(gametes('AABb').sort()).toEqual(['AB', 'AB', 'Ab', 'Ab'])
  })
  it('Aa x Aa gives 1:2:1 genotypes and 3:1 phenotypes', () => {
    const p = punnett('Aa', 'Aa')
    expect(genotypeCounts(p)).toEqual({ AA: 1, Aa: 2, aa: 1 })
    expect(Object.values(phenotypeCounts(p)).sort()).toEqual([1, 3])
  })
  it('dihybrid AaBb x AaBb gives 9:3:3:1', () => {
    const p = punnett('AaBb', 'AaBb')
    expect(p.cells.flat()).toHaveLength(16)
    expect(Object.values(phenotypeCounts(p)).sort((a, b) => a - b)).toEqual([1, 3, 3, 9])
    expect(genotypeCounts(p)['AaBb']).toBe(4)
  })
  it('test cross reveals the genotype', () => {
    expect(Object.values(phenotypeCounts(punnett('Aa', 'aa'))).sort()).toEqual([2, 2])
    expect(Object.keys(phenotypeCounts(punnett('AA', 'aa')))).toHaveLength(1)
  })
  it('normalises genotypes and phenotypes', () => {
    expect(normalise('aABb')).toBe('AaBb')
    expect(genePairs('AaBb')).toEqual(['Aa', 'Bb'])
    expect(phenotype('aa')).toBe('recessive')
    expect(phenotype('Aa')).toBe('dominant')
  })
  it('product rule equals the Punnett fraction', () => {
    const p = punnett('AaBb', 'AaBb')
    const g = genotypeCounts(p)
    for (const [geno, n] of Object.entries(g)) expect(probabilityProduct('AaBb', 'AaBb', geno)).toBeCloseTo(n / 16, 12)
    const sum = Object.keys(g).reduce((s, k) => s + probabilityProduct('AaBb', 'AaBb', k), 0)
    expect(sum).toBeCloseTo(1, 12)
  })
  it('matches a random-mating simulation', () => {
    let seed = 5
    const r = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    let aa = 0
    const N = 200000
    for (let i = 0; i < N; i++) if (r() < 0.5 && r() < 0.5) aa++
    expect(aa / N).toBeCloseTo(probabilityProduct('Aa', 'Aa', 'AA'), 2)
  })
  it('three genes give 64 cells', () => {
    expect(punnett('AaBbCc', 'AaBbCc').cells.flat()).toHaveLength(64)
  })
})
