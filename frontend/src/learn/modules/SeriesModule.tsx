import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { arithSum, converges, geomInfinite, geomSum, geomTerm, partialSums, ratioAt, ratioTest, taylorExp, taylorSin } from '../engines/series'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'
import { btnSecondary } from '../../ui'

const meta = moduleBySlug('sequences-series')!

const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1))
const SERIES = [
  { id: 'geo', label: 'Σ (1/2)ⁿ', term: (n: number) => Math.pow(0.5, n), note: 'Geometric with r = 1/2: converges to 1.' },
  { id: 'p2', label: 'Σ 1/n²', term: (n: number) => 1 / (n * n), note: 'p-series with p = 2: converges (to π²/6 ≈ 1.645).' },
  { id: 'harm', label: 'Σ 1/n', term: (n: number) => 1 / n, note: 'The harmonic series: the terms go to 0 but the sum diverges, very slowly.' },
  { id: 'alt', label: 'Σ (−1)ⁿ⁺¹/n', term: (n: number) => ((n % 2 ? 1 : -1) / n), note: 'Alternating harmonic: converges (to ln 2 ≈ 0.693).' },
  { id: 'fact', label: 'Σ 1/n!', term: (n: number) => 1 / fact(n), note: 'Converges very fast (to e − 1 ≈ 1.718).' },
] as const

export default function SeriesModule() {
  const [a1, setA1] = useState(2)
  const [d, setD] = useState(3)
  const [r, setR] = useState(0.5)
  const [n, setN] = useState(10)
  const [sid, setSid] = useState<(typeof SERIES)[number]['id']>('geo')
  const [N, setN2] = useState(20)
  const [x, setX] = useState(2)
  const [tn, setTn] = useState(4)
  const s = SERIES.find((q) => q.id === sid)!
  const ps = partialSums(s.term, 60)
  const lastRatio = ratioAt(s.term, 20)

  return (
    <ModuleShell meta={meta}>
      <Section title="Sequences: lists with a rule">
        <Prose>
          <p>
            A <strong>sequence</strong> is an ordered list a₁, a₂, a₃, …. A <strong>series</strong> is what you get by adding the terms. Two families matter most:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li><strong>Arithmetic:</strong> add the same number d each step. aₙ = a₁ + (n − 1)d. Sum of the first n terms: Sₙ = n(2a₁ + (n − 1)d)/2 (Gauss’s trick: pair first with last).</li>
            <li><strong>Geometric:</strong> multiply by the same ratio r each step. aₙ = a₁rⁿ⁻¹. Sₙ = a₁(1 − rⁿ)/(1 − r).</li>
          </ul>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="First term a₁" value={a1} min={-5} max={10} onChange={setA1} width="w-36" />
            <Slider label="Common difference d" value={d} min={-5} max={8} onChange={setD} width="w-36" />
            <Slider label="Ratio r" value={r} min={-2} max={2} step={0.1} onChange={setR} width="w-36" />
            <Slider label="Number of terms n" value={n} min={1} max={20} onChange={setN} width="w-36" />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Arithmetic: a₁ = {a1}, d = {d}</p>
              <p className="text-sm tabular-nums text-soft">Sₙ = {n}(2×{a1} + {n - 1}×{d})/2 = <strong className="text-ink">{fmt(arithSum(a1, d, n), 6)}</strong></p>
              <p className="text-xs text-muted">Terms grow linearly, so the sum grows like n².</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Geometric: a₁ = {a1}, r = {fmt(r, 3)}</p>
              <p className="text-sm tabular-nums text-soft">Sₙ = {fmt(geomSum(a1, r, n), 6)}{converges(r) && a1 !== 0 ? <> → S∞ = a₁/(1 − r) = <strong className="text-ink">{fmt(geomInfinite(a1, r), 6)}</strong></> : <> (|r| ≥ 1: no finite sum to infinity)</>}</p>
            </div>
          </div>
          <Plot xDomain={[1, 20]} yDomain={(() => { const v = Array.from({ length: 20 }, (_, i) => geomSum(a1, r, i + 1)).concat(a1 === 0 ? [0] : [geomInfinite(a1, r) || 0]); const lo = Math.min(0, ...v); const hi = Math.max(1, ...v); return [Math.max(lo, -50), Math.min(hi, 50)] as [number, number] })()} height={230} label="Partial sums of the geometric series">
            {({ sx, sy, y0, y1 }) => (
              <>
                {converges(r) && a1 !== 0 && <line x1={sx(1)} x2={sx(20)} y1={sy(geomInfinite(a1, r))} y2={sy(geomInfinite(a1, r))} strokeDasharray="5 4" className="stroke-warn" />}
                {Array.from({ length: 20 }, (_, i) => {
                  const v = geomSum(a1, r, i + 1)
                  return v >= y0 && v <= y1 ? <circle key={i} cx={sx(i + 1)} cy={sy(v)} r="4" className={i + 1 === n ? 'fill-warn' : 'fill-brand'} /> : null
                })}
              </>
            )}
          </Plot>
          <p className="text-xs text-muted">Partial sums of the geometric series. When |r| &lt; 1 they level off at a limit (dashed). Otherwise they run away or oscillate.</p>
        </Card>
        <div className="mt-3">
          <Note title="The geometric series test: converges exactly when |r| < 1">
            <p>If |r| &lt; 1 the terms shrink fast enough to add to a finite total: a₁ + a₁r + a₁r² + … = a₁/(1 − r). Example: 0.333… = 3/10 + 3/100 + … = 0.3/(1 − 0.1) = 1/3. Zeno’s paradox is exactly this: 1/2 + 1/4 + 1/8 + … = 1.</p>
          </Note>
        </div>
      </Section>

      <Section title="Does an infinite series converge?">
        <Prose>
          <p>
            Adding infinitely many numbers can give a finite answer or not. The <strong>partial sums</strong> S₁, S₂, S₃, … tell the story: the series <em>converges</em> if they settle toward a limit. A necessary first check: if the terms do not go to 0, the series diverges. But terms going to 0 is <em>not enough</em>: the harmonic series Σ1/n diverges.
          </p>
        </Prose>
        <div className="mb-3 mt-3 flex flex-wrap gap-2" role="group" aria-label="Series">
          {SERIES.map((q) => (
            <button key={q.id} type="button" aria-pressed={q.id === sid} className={`${btnSecondary} ${q.id === sid ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setSid(q.id)}>
              {q.label}
            </button>
          ))}
        </div>
        <Card>
          <Slider label="Terms shown" value={N} min={5} max={60} onChange={setN2} width="w-48" />
          <Plot xDomain={[1, 60]} yDomain={[0, Math.max(2.2, ...ps.slice(0, N), 1) * 1.05]} height={240} label="Partial sums against number of terms">
            {({ sx, sy }) => (
              <>
                <path d={ps.slice(0, N).map((v, i) => `${i ? 'L' : 'M'}${sx(i + 1).toFixed(1)} ${sy(v).toFixed(1)}`).join('')} fill="none" strokeWidth="2.5" className="stroke-brand" />
                {ps.slice(0, N).map((v, i) => <circle key={i} cx={sx(i + 1)} cy={sy(v)} r="3" className="fill-brand" />)}
              </>
            )}
          </Plot>
          <p className="mt-1 text-sm text-soft tabular-nums">
            S<sub>{N}</sub> = <strong className="text-ink">{fmt(ps[N - 1], 6)}</strong>. {s.note}
          </p>
          <p className="mt-1 text-sm text-soft tabular-nums">
            Ratio test: |aₙ₊₁/aₙ| at n = 20 is {fmt(lastRatio, 4)} → {ratioTest(lastRatio)}{ratioTest(lastRatio) === 'inconclusive' ? ' (ratio near 1: this test cannot decide; use p-series or another test)' : ''}.
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="p-series">
            <p>Σ 1/nᵖ converges if p &gt; 1 and diverges if p ≤ 1. So 1/n² converges but 1/n and 1/√n diverge.</p>
          </Note>
          <Note title="Ratio test">
            <p>Let L = lim |aₙ₊₁/aₙ|. If L &lt; 1 the series converges; if L &gt; 1 it diverges; if L = 1 the test says nothing. Ideal for factorials and exponentials.</p>
          </Note>
        </div>
      </Section>

      <Section title="Series that build functions: Taylor polynomials">
        <Prose>
          <p>
            Many functions can be written as infinite “polynomials”. For example eˣ = 1 + x + x²/2! + x³/3! + …, and sin x = x − x³/3! + x⁵/5! − …. Cutting the series off after a few terms gives an approximation that is very good near x = 0 and worse farther away. Add terms and watch it hug the true curve.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Number of terms" value={tn} min={1} max={10} onChange={setTn} width="w-44" />
            <Slider label="Evaluate at x" value={x} min={-3} max={3} step={0.1} onChange={setX} width="w-44" format={(v) => v.toFixed(1)} />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">eˣ and its Taylor polynomial</p>
              <Plot xDomain={[-3, 3]} yDomain={[-2, 10]} height={230} label="Exponential and Taylor approximation">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <path d={curvePath(Math.exp, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <path d={curvePath((v) => taylorExp(v, tn), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2" strokeDasharray="5 3" className="stroke-warn" />
                  </>
                )}
              </Plot>
              <p className="text-xs tabular-nums text-soft">At x = {fmt(x, 2)}: true {fmt(Math.exp(x), 6)}, {tn} terms {fmt(taylorExp(x, tn), 6)}.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">sin x and its Taylor polynomial</p>
              <Plot xDomain={[-7, 7]} yDomain={[-3, 3]} height={230} label="Sine and Taylor approximation">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <path d={curvePath(Math.sin, x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <path d={curvePath((v) => taylorSin(v, Math.ceil(tn / 2)), x0, x1, y0, y1, sx, sy, 300)} fill="none" strokeWidth="2" strokeDasharray="5 3" className="stroke-warn" />
                  </>
                )}
              </Plot>
              <p className="text-xs tabular-nums text-soft">At x = {fmt(x, 2)}: true {fmt(Math.sin(x), 6)}, {Math.ceil(tn / 2)} non-zero terms {fmt(taylorSin(x, Math.ceil(tn / 2)), 6)}.</p>
            </div>
          </div>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Believing Σaₙ converges because aₙ → 0 (the harmonic series is the counterexample). Using the geometric formula when |r| ≥ 1. Being off by one: the nth term has exponent n − 1, and Sₙ has n terms. Forgetting that the geometric sum formula starts at the <em>first</em> term, not at 1.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Find the sum of the first 20 terms of 5, 8, 11, 14, …</>}
            answer={670}
            hint="a₁ = 5, d = 3, n = 20: S = n(2a₁ + (n − 1)d)/2."
            explain={<>S = 20(10 + 57)/2 = 10 × 67 = 670.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>Find the sum to infinity of 12 + 4 + 4/3 + …</>}
            answer={18}
            hint="a₁ = 12, r = 1/3. S = a₁/(1 − r)."
            explain={<>12/(1 − 1/3) = 12/(2/3) = 18.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Does Σ 1/√n (n from 1 to ∞) converge?</>}
            options={['Yes, because 1/√n → 0', 'No: p-series with p = 1/2 ≤ 1 diverges', 'Yes, it is geometric', 'Cannot be decided']}
            answer={1}
            hint="Write 1/√n as 1/n^p and use the p-series test."
            explain={<>Here p = 1/2 ≤ 1, so the series diverges. Terms going to 0 is necessary but not sufficient.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>The 8th term of the geometric sequence 3, 6, 12, … is?</>}
            answer={384}
            hint="aₙ = a₁rⁿ⁻¹ with a₁ = 3, r = 2."
            explain={<>3 × 2⁷ = 3 × 128 = 384. (Check against the engine: {geomTerm(3, 2, 8)}.)</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
