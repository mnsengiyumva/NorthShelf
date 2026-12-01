// Confidence intervals, the t distribution and the central limit theorem.
import { quantile as zQuantile } from './normal'

/** Log gamma by the Lanczos approximation. */
export function lgamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]
  let y = x
  let tmp = x + 5.5
  tmp -= (x + 0.5) * Math.log(tmp)
  let ser = 1.000000000190015
  for (const cj of c) ser += cj / ++y
  return -tmp + Math.log((2.5066282746310005 * ser) / x)
}
export const tPdf = (x: number, df: number) => Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2)) / Math.sqrt(df * Math.PI) * Math.pow(1 + (x * x) / df, -(df + 1) / 2)
/** CDF by Simpson integration from 0, using symmetry. */
export function tCdf(x: number, df: number): number {
  const n = 600
  const a = 0
  const b = Math.abs(x)
  const h = (b - a) / n
  let s = tPdf(a, df) + tPdf(b, df)
  for (let i = 1; i < n; i++) s += tPdf(a + i * h, df) * (i % 2 ? 4 : 2)
  const area = (s * h) / 3
  return x >= 0 ? 0.5 + area : 0.5 - area
}
export function tQuantile(p: number, df: number): number {
  let lo = -50
  let hi = 50
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (tCdf(mid, df) < p) lo = mid
    else hi = mid
  }
  return (lo + hi) / 2
}
export interface Interval { lo: number; hi: number; margin: number }
export function meanInterval(mean: number, sd: number, n: number, level: number, useT: boolean): Interval {
  const tail = 1 - (1 - level) / 2
  const crit = useT ? tQuantile(tail, n - 1) : zQuantile(tail)
  const margin = (crit * sd) / Math.sqrt(n)
  return { lo: mean - margin, hi: mean + margin, margin }
}
/** Sample size needed for a margin of error E with known sigma. */
export const sampleSize = (sigma: number, E: number, level: number) => Math.ceil(Math.pow((zQuantile(1 - (1 - level) / 2) * sigma) / E, 2))
export function rng(seed: number) {
  let s = seed >>> 0
  return () => ((s = (Math.imul(1664525, s) + 1013904223) >>> 0) / 4294967296)
}
export const normalSample = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())
export const exponentialSample = (r: () => number, mean = 1) => -mean * Math.log(1 - r())
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length
export const stdev = (xs: number[]) => {
  const m = mean(xs)
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1))
}
