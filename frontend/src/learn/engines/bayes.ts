// Bayes' theorem for a test with given prevalence, sensitivity and specificity.
export interface TestSpec {
  prevalence: number // P(condition)
  sensitivity: number // P(positive | condition)
  specificity: number // P(negative | no condition)
}

export interface Counts {
  population: number
  truePositive: number
  falseNegative: number
  falsePositive: number
  trueNegative: number
}

/** "Natural frequency" breakdown of a population. */
export function counts(t: TestSpec, population: number): Counts {
  const sick = population * t.prevalence
  const well = population - sick
  return {
    population,
    truePositive: sick * t.sensitivity,
    falseNegative: sick * (1 - t.sensitivity),
    falsePositive: well * (1 - t.specificity),
    trueNegative: well * t.specificity,
  }
}

export const pPositive = (t: TestSpec) => t.prevalence * t.sensitivity + (1 - t.prevalence) * (1 - t.specificity)
/** P(condition | positive test). */
export const posteriorPositive = (t: TestSpec) => (t.prevalence * t.sensitivity) / pPositive(t)
/** P(condition | negative test). */
export const posteriorNegative = (t: TestSpec) => (t.prevalence * (1 - t.sensitivity)) / (1 - pPositive(t))

/** Update a probability with a likelihood ratio, via odds. */
export function updateWithLR(prior: number, lr: number): number {
  const odds = (prior / (1 - prior)) * lr
  return odds / (1 + odds)
}
export const positiveLR = (t: TestSpec) => t.sensitivity / (1 - t.specificity)

/** Probability after a sequence of independent positive tests. */
export function afterPositives(t: TestSpec, n: number): number {
  let p = t.prevalence
  for (let i = 0; i < n; i++) p = (p * t.sensitivity) / (p * t.sensitivity + (1 - p) * (1 - t.specificity))
  return p
}
