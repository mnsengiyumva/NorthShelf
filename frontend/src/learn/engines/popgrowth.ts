// Population growth: exponential, logistic and the discrete logistic map.
export const exponential = (N0: number, r: number, t: number) => N0 * Math.exp(r * t)
export const logistic = (N0: number, r: number, K: number, t: number) => K / (1 + ((K - N0) / N0) * Math.exp(-r * t))
export const doublingTime = (r: number) => Math.LN2 / r
/** Growth rate dN/dt of the logistic model. */
export const logisticRate = (N: number, r: number, K: number) => r * N * (1 - N / K)
export const maxGrowthPopulation = (K: number) => K / 2
/** Time at which the logistic curve reaches N. */
export const timeToReach = (N0: number, r: number, K: number, N: number) => Math.log(((K - N0) / N0) * (N / (K - N))) / r

export function discreteLogistic(x0: number, r: number, steps: number): number[] {
  const out = [x0]
  for (let i = 0; i < steps; i++) {
    const x = out[out.length - 1]
    out.push(r * x * (1 - x))
  }
  return out
}
