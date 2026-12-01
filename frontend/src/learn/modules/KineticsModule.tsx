import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { btnSecondary } from '../../ui'
import { arrhenius, conc, fitOrder, halfLife, kFromSlope, LINEAR_LABEL, linearised, type Order } from '../engines/kinetics'
import { fmt } from '../engines/derivatives'
import { curvePath } from '../plotUtils'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('reaction-kinetics')!

const ORDERS: Order[] = [0, 1, 2]
const RATE_LAW = { 0: 'rate = k', 1: 'rate = k[A]', 2: 'rate = k[A]²' } as const
const K_UNITS = { 0: 'M/s', 1: '1/s', 2: '1/(M·s)' } as const

export default function KineticsModule() {
  const [order, setOrder] = useState<Order>(1)
  const [k, setK] = useState(0.1)
  const [A0, setA0] = useState(1)
  const th = halfLife(order, k, A0)

  // mystery data experiment
  const [mystery, setMystery] = useState<Order>(2)
  const ts = [0, 10, 20, 30, 40, 50, 60]
  const data = ts.map((t) => conc(mystery, mystery === 0 ? 0.01 : mystery === 1 ? 0.05 : 0.1, 1, t))
  const fit = fitOrder(ts, data)
  const [view, setView] = useState<Order>(0)

  // Arrhenius
  const [Ea, setEa] = useState(60)
  const Tc = 25
  const rateAt = (c: number) => arrhenius(1e10, Ea * 1000, c + 273.15)
  const ratio = rateAt(Tc + 10) / rateAt(Tc)

  return (
    <ModuleShell meta={meta}>
      <Section title="How fast does a reaction go?">
        <Prose>
          <p>
            <strong>Kinetics</strong> is the study of reaction <em>speed</em>, which is a completely separate question from whether a reaction can happen at all. Diamond is thermodynamically unstable relative to graphite, yet it lasts forever because the rate is essentially zero. The <strong>rate</strong> is how quickly a concentration changes: rate = −Δ[A]/Δt.
          </p>
          <p>
            Experiments show that rate usually depends on concentration according to a <strong>rate law</strong>, rate = k[A]<sup>n</sup>. The exponent n is the <strong>order</strong> and must be found by experiment; it is <em>not</em> read from the balanced equation. The <strong>rate constant k</strong> depends on temperature, not on concentration.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: zero, first and second order">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Reaction order">
          {ORDERS.map((o) => (
            <button key={o} type="button" aria-pressed={o === order} className={`${btnSecondary} ${o === order ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setOrder(o)}>
              {['Zero', 'First', 'Second'][o]} order
            </button>
          ))}
        </div>
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label={`k (${K_UNITS[order]})`} value={k} min={0.01} max={0.3} step={0.01} onChange={setK} format={(v) => v.toFixed(2)} />
            <Slider label="[A]₀ (M)" value={A0} min={0.2} max={2} step={0.1} onChange={setA0} format={(v) => v.toFixed(1)} />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <div>
              <p className="mb-1 text-sm font-semibold text-ink">{RATE_LAW[order]} — [A] against time</p>
              <Plot xDomain={[0, 60]} yDomain={[0, 2]} height={240} label="Concentration against time">
                {({ sx, sy, x0, x1, y0, y1 }) => (
                  <>
                    <path d={curvePath((t) => conc(order, k, A0, t), x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    {Number.isFinite(th) && th <= 60 && (
                      <>
                        <line x1={sx(th)} x2={sx(th)} y1={sy(0)} y2={sy(A0 / 2)} strokeDasharray="4 4" className="stroke-warn" />
                        <circle cx={sx(th)} cy={sy(A0 / 2)} r="5" className="fill-warn" />
                      </>
                    )}
                  </>
                )}
              </Plot>
            </div>
            <div className="text-sm text-soft">
              <p className="tabular-nums">Half-life t½ = <strong className="text-ink">{fmt(th, 4)} s</strong></p>
              <p className="mt-2">
                {order === 0 && 'Zero order: the rate is constant, so [A] falls in a straight line and t½ = [A]₀/2k gets shorter as the reaction proceeds.'}
                {order === 1 && 'First order: the curve falls steeply, then levels. t½ = 0.693/k does not depend on [A]₀: every half-life halves the amount, like radioactive decay.'}
                {order === 2 && 'Second order: it falls quickly at first and then very slowly. t½ = 1/(k[A]₀) gets longer as the reaction proceeds.'}
              </p>
              <p className="mt-2 text-xs text-muted">Try changing [A]₀: only for first order does the half-life stay the same.</p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Finding the order from data">
        <Prose>
          <p>
            Each order has a quantity that plots as a <strong>straight line</strong> against time: [A] for zero order, ln[A] for first order, 1/[A] for second order. Plot all three and see which is straight. The slope then gives k.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-soft">Mystery reaction (secretly):</span>
            {ORDERS.map((o) => (
              <button key={o} type="button" aria-pressed={o === mystery} className={`${btnSecondary} ${o === mystery ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setMystery(o)}>
                {['Zero', 'First', 'Second'][o]}
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Which plot">
            {ORDERS.map((o) => (
              <button key={o} type="button" aria-pressed={o === view} className={`${btnSecondary} ${o === view ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => setView(o)}>
                Plot {LINEAR_LABEL[o]}
              </button>
            ))}
          </div>
          {(() => {
            const ys = data.map((a) => linearised(view, a))
            const lo = Math.min(...ys)
            const hi = Math.max(...ys)
            const pad = (hi - lo) * 0.1 || 1
            const f = fit.fits[view]
            return (
              <>
                <Plot xDomain={[0, 60]} yDomain={[lo - pad, hi + pad]} height={240} label={`Data plotted as ${LINEAR_LABEL[view]}`}>
                  {({ sx, sy }) => (
                    <>
                      <line x1={sx(0)} y1={sy(f.intercept)} x2={sx(60)} y2={sy(f.intercept + f.slope * 60)} strokeDasharray="4 4" className="stroke-muted" />
                      {ts.map((t, i) => <circle key={t} cx={sx(t)} cy={sy(ys[i])} r="4.5" className="fill-brand" />)}
                    </>
                  )}
                </Plot>
                <p className="mt-1 text-sm tabular-nums text-soft">
                  Straight-line fit for {LINEAR_LABEL[view]}: R² = <strong className="text-ink">{fmt(f.r2, 5)}</strong>. {fit.best === view ? 'Best fit: this is a straight line, so this is the order.' : 'Visibly curved: not this order.'}
                </p>
              </>
            )
          })()}
          <p className="mt-1 text-sm text-soft tabular-nums">
            Best fit is order <strong className="text-ink">{fit.best}</strong>, with k = {fmt(kFromSlope(fit.best, fit.fits[fit.best].slope), 3)} {K_UNITS[fit.best]}.
          </p>
        </Card>
      </Section>

      <Section title="Temperature and the Arrhenius equation">
        <Prose>
          <p>
            Heating nearly always speeds a reaction up. For molecules to react they must collide with at least the <strong>activation energy E<sub>a</sub></strong>. Hotter molecules have far more collisions above that threshold. Quantitatively, <code>k = A e<sup>−Ea/RT</sup></code> (T in kelvin). The popular rule that “10 °C hotter doubles the rate” is only an approximation of this.
          </p>
        </Prose>
        <Card className="mt-3">
          <Slider label="Activation energy Ea (kJ/mol)" value={Ea} min={20} max={120} step={5} width="w-64" onChange={setEa} />
          <Plot xDomain={[0, 100]} yDomain={[0, 1]} height={220} label="Relative rate constant against temperature">
            {({ sx, sy, x0, x1, y0, y1 }) => (
              <path d={curvePath((c) => rateAt(c) / rateAt(100), x0, x1, y0, y1, sx, sy, 100)} fill="none" strokeWidth="2.5" className="stroke-brand" />
            )}
          </Plot>
          <p className="mt-1 text-xs text-muted">Rate constant relative to its value at 100 °C. Higher Ea gives a steeper curve (more sensitive to temperature).</p>
          <p className="mt-2 text-sm tabular-nums text-soft">
            Going from {Tc} °C to {Tc + 10} °C multiplies k by <strong className="text-ink">{fmt(ratio, 3)}</strong>.
          </p>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Reading the order from the coefficients of the balanced equation (it comes from experiments). Forgetting that k has different units for each order. Believing a catalyst is used up (it lowers Ea and is regenerated). Using °C in the Arrhenius equation.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A first-order reaction has k = 0.0231 s⁻¹. What is its half-life (s)?</>}
            answer={30}
            tolerance={0.5}
            hint="t½ = ln 2 / k."
            explain={<>0.693 / 0.0231 = 30 s.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>A first-order reaction starts at 0.80 M and has t½ = 10 s. What is [A] after 30 s (M)?</>}
            answer={0.1}
            tolerance={0.005}
            hint="30 s is three half-lives. Halve three times."
            explain={<>0.80 → 0.40 → 0.20 → 0.10 M.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>A plot of ln[A] against time is a straight line. The reaction is…</>}
            options={['Zero order', 'First order', 'Second order', 'Cannot tell']}
            answer={1}
            hint="Which order linearises with a logarithm?"
            explain={<>Integrating rate = k[A] gives ln[A] = ln[A]₀ − kt, a straight line with slope −k.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>Doubling [A] quadruples the rate. The order in A is…</>}
            options={['0', '1', '2', '4']}
            answer={2}
            hint="Rate ∝ [A]ⁿ, so 2ⁿ = 4."
            explain={<>2ⁿ = 4 gives n = 2.</>}
          />
          <ChoiceQuestion
            number={5}
            prompt={<>A catalyst speeds up a reaction by…</>}
            options={['Raising the temperature', 'Lowering the activation energy', 'Increasing the equilibrium constant', 'Being consumed to make products']}
            answer={1}
            hint="Think of the energy barrier."
            explain={<>A catalyst gives the reaction a lower-barrier path. It is not consumed and does not change K.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
