import { describe, expect, it } from 'vitest'
import { afterPositives, counts, pPositive, positiveLR, posteriorNegative, posteriorPositive, updateWithLR } from './bayes'

const T = { prevalence: 0.01, sensitivity: 0.9, specificity: 0.95 }

describe('bayes', () => {
  it('classic example: about 15% of positives are real', () => {
    expect(posteriorPositive(T)).toBeCloseTo(0.009 / (0.009 + 0.0495), 12)
    expect(posteriorPositive(T)).toBeCloseTo(0.1538, 3)
  })
  it('natural frequencies give the same posterior', () => {
    const k = counts(T, 100000)
    expect(k.truePositive + k.falseNegative + k.falsePositive + k.trueNegative).toBeCloseTo(100000, 6)
    expect(k.truePositive / (k.truePositive + k.falsePositive)).toBeCloseTo(posteriorPositive(T), 12)
    expect(k.falseNegative / (k.falseNegative + k.trueNegative)).toBeCloseTo(posteriorNegative(T), 12)
  })
  it('matches a Monte Carlo simulation', () => {
    let seed = 99
    const r = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
    const t = { prevalence: 0.2, sensitivity: 0.8, specificity: 0.9 }
    let pos = 0
    let posSick = 0
    for (let i = 0; i < 400000; i++) {
      const sick = r() < t.prevalence
      const positive = sick ? r() < t.sensitivity : r() < 1 - t.specificity
      if (positive) {
        pos++
        if (sick) posSick++
      }
    }
    expect(posSick / pos).toBeCloseTo(posteriorPositive(t), 2)
    expect(pos / 400000).toBeCloseTo(pPositive(t), 2)
  })
  it('odds form with likelihood ratio equals the direct formula', () => {
    expect(updateWithLR(T.prevalence, positiveLR(T))).toBeCloseTo(posteriorPositive(T), 12)
  })
  it('repeated positives raise the probability and approach 1', () => {
    expect(afterPositives(T, 1)).toBeCloseTo(posteriorPositive(T), 12)
    expect(afterPositives(T, 2)).toBeGreaterThan(afterPositives(T, 1))
    expect(afterPositives(T, 6)).toBeGreaterThan(0.999)
  })
  it('a perfect test gives certainty; a useless one changes nothing', () => {
    expect(posteriorPositive({ prevalence: 0.3, sensitivity: 1, specificity: 1 })).toBe(1)
    expect(posteriorPositive({ prevalence: 0.3, sensitivity: 0.5, specificity: 0.5 })).toBeCloseTo(0.3, 12)
  })
})
