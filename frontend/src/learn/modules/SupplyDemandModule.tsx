import { useState } from 'react'
import { btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { equilibrium, excessSupply, priceControl, qDemanded, qSupplied, surplus, type Market } from '../engines/market'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('supply-demand')!
const BASE: Market = { a: 100, b: 2, c: 10, d: 1 }

export default function SupplyDemandModule() {
  const [dShift, setDShift] = useState(0)
  const [sShift, setSShift] = useState(0)
  const [price, setPrice] = useState<number | null>(null)
  const [ctl, setCtl] = useState<'none' | 'ceiling' | 'floor'>('none')
  const m: Market = { ...BASE, a: BASE.a + dShift, c: BASE.c + sShift }
  const e0 = equilibrium(BASE)
  const e = equilibrium(m)
  const P = price ?? e.P
  const s = surplus(m)
  const pc = ctl === 'none' ? null : priceControl(m, ctl, P)
  const sTraded = pc && pc.binding ? surplus(m, P, pc.Q) : s
  const pMax = m.a / m.b

  return (
    <ModuleShell meta={meta}>
      <Section title="Prices coordinate millions of decisions">
        <Prose>
          <p>
            In a market, buyers and sellers each respond to price. <strong>Demand</strong> shows how much buyers want at each price: higher price, smaller quantity demanded (the <em>law of demand</em>). <strong>Supply</strong> shows how much sellers will offer: higher price, larger quantity supplied (the <em>law of supply</em>). Drawn with price on the vertical axis, demand slopes down and supply slopes up.
          </p>
          <p>
            Where the curves cross is the <strong>equilibrium</strong>: the one price at which the quantity buyers want equals the quantity sellers offer. Above it there is a <strong>surplus</strong> (unsold goods push the price down); below it there is a <strong>shortage</strong> (competing buyers push the price up). So the price moves toward equilibrium by itself.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: shift the curves">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Demand shift (consumers want more →)" value={dShift} min={-40} max={40} step={5} onChange={setDShift} width="w-52" />
            <Slider label="Supply shift (producers offer more →)" value={sShift} min={-30} max={30} step={5} onChange={setSShift} width="w-52" />
          </div>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Price control">
            {(['none', 'ceiling', 'floor'] as const).map((k) => (
              <button key={k} type="button" aria-pressed={ctl === k} className={`${btnSecondary} ${ctl === k ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => { setCtl(k); if (k === 'none') setPrice(null); else if (price === null) setPrice(k === 'ceiling' ? Math.round(e.P * 0.7) : Math.round(e.P * 1.3)) }}>
                {k === 'none' ? 'Free market' : k === 'ceiling' ? 'Price ceiling (maximum)' : 'Price floor (minimum)'}
              </button>
            ))}
          </div>
          {ctl !== 'none' && <div className="mt-3"><Slider label={ctl === 'ceiling' ? 'Legal maximum price' : 'Legal minimum price'} value={P} min={1} max={Math.floor(pMax)} step={1} onChange={setPrice} width="w-52" /></div>}
          <div className="mt-3">
            <Plot xDomain={[0, 120]} yDomain={[0, 70]} height={320} label="Supply and demand graph with equilibrium">
              {({ sx, sy }) => {
                const D = (q: number) => (m.a - q) / m.b
                const S = (q: number) => (q - m.c) / m.d
                const qa = (f: (q: number) => number, lo: number, hi: number) => `M${sx(lo)} ${sy(f(lo))}L${sx(hi)} ${sy(f(hi))}`
                const q0 = 0
                const q1 = 120
                const consTri = `M${sx(0)} ${sy(D(0))}L${sx(sTraded === s ? e.Q : (pc?.Q ?? e.Q))} ${sy(D(pc && pc.binding ? pc.Q : e.Q))}L${sx(pc && pc.binding ? pc.Q : e.Q)} ${sy(pc && pc.binding ? P : e.P)}L${sx(0)} ${sy(pc && pc.binding ? P : e.P)}Z`
                return (
                  <>
                    <path d={consTri} className="fill-brand-soft" opacity="0.8" />
                    <path d={qa(D, q0, Math.min(q1, m.a))} fill="none" strokeWidth="2.5" className="stroke-brand" />
                    <path d={qa(S, Math.max(0, m.c), q1)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                    <path d={qa((q) => (BASE.a - q) / BASE.b, 0, BASE.a)} fill="none" strokeWidth="1.2" strokeDasharray="4 4" className="stroke-brand" opacity="0.4" />
                    <path d={qa((q) => (q - BASE.c) / BASE.d, Math.max(0, BASE.c), q1)} fill="none" strokeWidth="1.2" strokeDasharray="4 4" className="stroke-warn" opacity="0.4" />
                    <text x={sx(Math.min(m.a, 100)) - 6} y={sy(D(Math.min(m.a, 100))) - 6} textAnchor="end" className="fill-brand text-xs font-semibold">Demand</text>
                    <text x={sx(100)} y={sy(S(100)) - 6} textAnchor="end" className="fill-warn text-xs font-semibold">Supply</text>
                    {ctl !== 'none' && <line x1={sx(0)} x2={sx(120)} y1={sy(P)} y2={sy(P)} strokeWidth="2" className="stroke-ink" />}
                    <circle cx={sx(e.Q)} cy={sy(e.P)} r="6" className="fill-ok stroke-surface" strokeWidth="2" />
                    <text x={sx(e.Q) + 9} y={sy(e.P) + 4} className="fill-ink text-xs">E</text>
                  </>
                )
              }}
            </Plot>
            <p className="text-xs text-muted">Faint dashed lines: the original curves. Shaded: consumer surplus. Price is on the vertical axis, quantity on the horizontal axis.</p>
          </div>
          <div className="mt-2 grid gap-1 text-sm tabular-nums text-soft sm:grid-cols-2" aria-live="polite">
            <p>Equilibrium: P = <strong className="text-ink">{fmt(e.P, 4)}</strong>, Q = <strong className="text-ink">{fmt(e.Q, 4)}</strong> (was {fmt(e0.P, 4)}, {fmt(e0.Q, 4)})</p>
            <p>Consumer surplus {fmt(sTraded.consumer, 4)} · Producer surplus {fmt(sTraded.producer, 4)}</p>
            {pc && (
              <p className="sm:col-span-2">
                At the legal price {fmt(P, 3)}: buyers want {fmt(qDemanded(m, P), 3)}, sellers offer {fmt(qSupplied(m, P), 3)}.{' '}
                {pc.binding ? <strong className="text-ink">{ctl === 'ceiling' ? `Binding: shortage of ${fmt(pc.shortage, 3)}; only ${fmt(pc.Q, 3)} traded.` : `Binding: surplus of ${fmt(pc.surplusGoods, 3)} unsold; only ${fmt(pc.Q, 3)} traded.`}</strong> : 'Not binding: the market price is already on the right side of the limit, so nothing changes.'}
              </p>
            )}
            {ctl === 'none' && <p className="sm:col-span-2">At a price of 40 there would be a {fmt(excessSupply(m, 40), 3)} unit surplus.</p>}
          </div>
        </Card>
      </Section>

      <Section title="Movement along a curve versus a shift of the curve">
        <div className="grid gap-4 md:grid-cols-2">
          <Note title="Movement along">
            <p>A change in the <strong>price of the good itself</strong> moves you along the demand or supply curve: a “change in quantity demanded/supplied”.</p>
          </Note>
          <Note title="Shift of the curve">
            <p>Anything <em>else</em> shifts the whole curve: a “change in demand/supply”. Demand shifts with income, tastes, population and the prices of substitutes and complements. Supply shifts with input costs, technology and the number of sellers.</p>
          </Note>
        </div>
        <Prose>
          <p className="mt-3">Try the sliders and read off the rule: <strong>demand up → price and quantity both rise; supply up → price falls and quantity rises</strong>. When both shift, one of price or quantity is ambiguous, depending on which shift is bigger.</p>
        </Prose>
        <Note title="Common mistakes" tone="warn">
          <p>Saying a higher price “decreases demand” (it decreases the <em>quantity demanded</em>; demand itself is the whole curve). Treating a price ceiling as helping everyone: those who get the good pay less, but the quantity falls and some buyers cannot get any. Forgetting that price on the vertical axis means “higher up” is a higher price.</p>
        </Note>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>Demand is Qd = 100 − 2P and supply is Qs = 10 + P. What is the equilibrium price?</>}
            answer={30}
            hint="Set Qd = Qs: 100 − 2P = 10 + P."
            explain={<>90 = 3P, so P = 30 and Q = 40.</>}
          />
          <ChoiceQuestion
            number={2}
            prompt={<>A new study shows that coffee is healthy. What happens in the coffee market?</>}
            options={['Demand shifts right: price and quantity rise', 'Supply shifts right: price falls', 'Quantity demanded falls', 'Nothing changes']}
            answer={0}
            hint="Tastes changed, which curve does that move?"
            explain={<>Tastes affect demand. A rightward shift of demand raises both the equilibrium price and quantity.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>A city sets a rent ceiling below the equilibrium rent. The result is…</>}
            options={['A surplus of apartments', 'A shortage of apartments', 'No change', 'A higher quantity of apartments supplied']}
            answer={1}
            hint="At a price below equilibrium, compare Qd and Qs."
            explain={<>Below equilibrium, quantity demanded exceeds quantity supplied: a shortage, and landlords supply fewer units than before.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>Using the same market, a price floor of 40 is imposed. How many units are left unsold? (Qd = 100 − 2P, Qs = 10 + P)</>}
            answer={30}
            hint="Qs(40) − Qd(40) = 50 − 20."
            explain={<>At P = 40, sellers offer 50 but buyers want only 20, so 30 units are unsold.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
