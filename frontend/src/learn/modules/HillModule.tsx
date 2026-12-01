import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { delivery, fit, hillPlot, ligandFor, saturation, switchRatio } from '../engines/hill'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('hill-cooperativity')!

export default function HillModule() {
  const [K, setK] = useState(26)
  const [n, setN] = useState(2.8)
  const [pl, setPl] = useState(100)
  const [pt, setPt] = useState(40)
  const [L, setL] = useState(26)
  const th = saturation(L, K, n)
  // fit check: synthesise noiseless "data" and recover n, K
  const Ls = [5, 10, 20, 30, 50, 80]
  const f = fit(Ls, Ls.map((x) => saturation(x, K, n)))

  return (
    <ModuleShell meta={meta}>
      <Section title="Why haemoglobin is an S-shaped switch">
        <Prose>
          <p>
            A protein P with one binding site for ligand L has fractional saturation θ = [L]/(K + [L]), a hyperbola (myoglobin is an example). It responds gradually: to go from 10% to 90% saturated you must raise [L] 81-fold. Haemoglobin has four sites, and binding at one raises the affinity of the others (<strong>cooperativity</strong>). Its saturation is S-shaped.
          </p>
          <p>
            A simple empirical model is the <strong>Hill equation</strong>: θ = [L]<sup>n</sup>/(K<sup>n</sup> + [L]<sup>n</sup>). Here K is the ligand concentration giving half saturation (P50 for oxygen) and n, the <strong>Hill coefficient</strong>, measures the steepness. n = 1 is no cooperativity; n &gt; 1 is positive cooperativity; the maximum possible is the number of sites. Rearranging gives a straight line: log[θ/(1 − θ)] = n log[L] − n log K. This is the <strong>Hill plot</strong>, whose slope is n. Real haemoglobin has n ≈ 2.8 (less than 4, since binding is not perfectly all-or-none) and P50 ≈ 26 mmHg.
          </p>
          <p>
            Cooperativity buys a sharper switch. The ratio of ligand needed to go from 10% to 90% saturation is 81<sup>1/n</sup>: 81 for n = 1, 9 for n = 2, about 4.3 for n = 3. So haemoglobin can load oxygen almost fully in the lungs (pO₂ ≈ 100 mmHg) and release a lot at working tissue (≈ 40 mmHg, or lower), where a hyperbolic carrier would only release a little.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: tune cooperativity">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Half-saturation K (P50)" value={K} min={5} max={60} onChange={setK} width="w-44" />
            <Slider label="Hill coefficient n" value={n} min={1} max={4} step={0.1} onChange={setN} width="w-44" format={(v) => v.toFixed(1)} />
            <Slider label="Ligand [L]" value={L} min={1} max={120} onChange={setL} width="w-44" />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-ink">Saturation curve</p>
              <Plot xDomain={[0, 120]} yDomain={[0, 1.02]} height={250} label="Fractional saturation against ligand concentration">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <path d={curvePath((x) => saturation(x, K, 1), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="1.5" strokeDasharray="4 4" className="stroke-muted" />
                    <path d={curvePath((x) => saturation(x, K, n), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <circle cx={sx(L)} cy={sy(th)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">Solid: Hill curve with your n. Dashed: n = 1 (no cooperation) with the same K.</p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Hill plot (log–log)</p>
              <Plot xDomain={[0, 2.2]} yDomain={[-2, 2]} height={250} label="Hill plot: log of odds against log ligand">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <line x1={sx(x0)} x2={sx(x1)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                    <path d={curvePath((x) => n * x - n * Math.log10(K), x0, x1, y0, y1, sx, sy, 50)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <circle cx={sx(hillPlot(L, K, n).x)} cy={sy(Math.max(-2, Math.min(2, hillPlot(L, K, n).y)))} r="5" className="fill-warn" />
                  </>
                )}
              </Plot>
              <p className="text-xs text-muted">A straight line of slope n crossing zero at log K.</p>
            </div>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>θ at [L] = {L}: <strong className="text-ink">{fmt(th, 4)}</strong> ({fmt(100 * th, 3)}% saturated)</p>
            <p>10% → 90% needs a <strong className="text-ink">{fmt(switchRatio(n), 3)}-fold</strong> change in [L] (81<sup>1/n</sup>); [L] for 90% = {fmt(ligandFor(0.9, K, n), 4)}</p>
            <p>Fit of the Hill plot to noiseless points: n = {fmt(f.n, 4)}, K = {fmt(f.K, 4)} (recovers your inputs)</p>
          </div>
        </Card>
      </Section>

      <Section title="Oxygen delivery: why n matters">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Lung pO₂ (mmHg)" value={pl} min={60} max={120} onChange={setPl} width="w-44" />
            <Slider label="Tissue pO₂ (mmHg)" value={pt} min={10} max={60} onChange={setPt} width="w-44" />
          </div>
          <p className="mt-3 text-sm tabular-nums text-soft">
            Oxygen unloaded per pass = θ(lung) − θ(tissue) = {fmt(saturation(pl, K, n), 3)} − {fmt(saturation(pt, K, n), 3)} = <strong className="text-ink">{fmt(delivery(pl, pt, K, n), 3)}</strong> of capacity.<br />
            A non-cooperative carrier with the same P50 (n = 1) would release only {fmt(delivery(pl, pt, K, 1), 3)}. Cooperativity delivers {fmt(delivery(pl, pt, K, n) / delivery(pl, pt, K, 1), 3)}× more.
          </p>
        </Card>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <Note title="Beyond haemoglobin">
            <p>The same sigmoid shows up wherever a response must behave like a switch: transcription factors binding promoters, enzymes with allosteric regulation, gene circuits, and even the dose–response of drugs. Systems biologists use n as a quick measure of “ultrasensitivity”.</p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>Treating n as the number of binding sites (it is a steepness, and is at most the number of sites). Applying the Hill plot at the extremes (θ near 0 or 1), where the data are noisy and the slope tends to 1. Forgetting K is half-saturation only in concentration terms: with Hill’s form, K<sup>n</sup> appears in the equation. Using a linear axis for [L] and expecting a straight Hill plot.</p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion number={1} prompt={<>K = 26 mmHg, n = 2.8. What fraction of haemoglobin is saturated at pO₂ = 26 mmHg?</>} answer={0.5} tolerance={0.005} hint="At [L] = K, θ = 1/2 whatever n is." explain={<>[L]ⁿ/(Kⁿ + [L]ⁿ) = ½ when [L] = K.</>} />
          <NumberQuestion number={2} prompt={<>With n = 2, by what factor must [L] rise to go from 10% to 90% saturation?</>} answer={9} hint="81^(1/n)." explain={<>81<sup>1/2</sup> = 9.</>} />
          <ChoiceQuestion number={3} prompt={<>On a Hill plot, the slope of the line equals…</>} options={['K', 'The Hill coefficient n', 'The maximum saturation', 'The number of ligands bound']} answer={1} hint="log[θ/(1−θ)] = n log[L] − n log K." explain={<>The slope is n, and the intercept at log[θ/(1 − θ)] = 0 gives log K.</>} />
          <ChoiceQuestion number={4} prompt={<>Positive cooperativity makes the saturation curve…</>} options={['A hyperbola', 'S-shaped (sigmoidal)', 'A straight line', 'Decreasing']} answer={1} hint="n greater than 1." explain={<>Binding raises the affinity of remaining sites, so the curve is flat at low [L], steep in the middle, and flat again near saturation.</>} />
        </div>
      </Section>
    </ModuleShell>
  )
}
