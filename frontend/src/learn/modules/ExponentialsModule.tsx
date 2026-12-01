import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { compound, continuous, doublingTime, factorFromRate, halfLife, logBase, timeToReach, value } from '../engines/exponentials'
import { moduleBySlug } from '../modules'
import { curvePath } from '../plotUtils'

const meta = moduleBySlug('exponentials-logs')!

export default function ExponentialsModule() {
  // linear vs exponential
  const [start, setStart] = useState(100)
  const [add, setAdd] = useState(20)
  const [rate, setRate] = useState(20)
  const factor = factorFromRate(rate)
  const lin = (t: number) => start + add * t
  const expo = (t: number) => start * Math.pow(factor, t)

  // model and solving for time
  const [a, setA] = useState(500)
  const [pct, setPct] = useState(8)
  const m = { a, b: factorFromRate(pct) }
  const [target, setTarget] = useState(1500)
  const growing = m.b > 1
  const reachable = m.b !== 1 && target > 0 && (growing ? target > a : target < a)
  const tReach = reachable ? timeToReach(m, target) : NaN
  const tMax = pct === 0 ? 10 : Math.min(60, Math.max(10, Math.ceil(Math.abs(Math.log(8) / Math.log(m.b)))))
  const yMax = growing ? Math.max(target, value(m, tMax)) * 1.05 : a * 1.05

  // compound interest
  const [P, setP] = useState(1000)
  const [r, setR] = useState(6)
  const [yrs, setYrs] = useState(10)
  const freqs: [string, number][] = [['yearly', 1], ['monthly', 12], ['daily', 365]]

  // log laws
  const [lx, setLx] = useState(8)
  const [ly, setLy] = useState(4)

  return (
    <ModuleShell meta={meta}>
      <Section title="Adding versus multiplying">
        <Prose>
          <p>
            <strong>Linear</strong> growth adds the same <em>amount</em> every step: $100, $120, $140, $160… <strong>Exponential</strong> growth multiplies by the same <em>factor</em> every step: $100, $120, $144, $172.80… The first change is the same, but the exponential one speeds up, because each step multiplies a bigger number. Compare them below.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Starting value" value={start} min={10} max={500} step={10} onChange={setStart} />
            <Slider label="Linear: add per step" value={add} min={0} max={100} step={5} onChange={setAdd} />
            <Slider label="Exponential: % growth per step" value={rate} min={0} max={50} step={1} onChange={setRate} format={(v) => `${v}%`} />
          </div>
          <div className="mt-3 grid gap-4 lg:grid-cols-2">
            <Plot xDomain={[0, 12]} yDomain={[0, Math.max(lin(12), expo(12)) * 1.05]} label="Linear and exponential growth compared">
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath(lin, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-warn" />
                  <path d={curvePath(expo, x0, x1, y0, y1, sx, sy, 200)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                </>
              )}
            </Plot>
            <table className="w-full border-collapse self-start text-sm">
              <thead>
                <tr className="border-b border-line-strong text-left text-ink">
                  <th className="py-1.5 pr-3">Step</th>
                  <th className="py-1.5 pr-3 text-warn">Linear</th>
                  <th className="py-1.5 text-brand">Exponential</th>
                </tr>
              </thead>
              <tbody>
                {[0, 1, 2, 3, 4, 5, 10].map((t) => (
                  <tr key={t} className="border-b border-line text-soft">
                    <td className="py-1 pr-3 tabular-nums">{t}</td>
                    <td className="py-1 pr-3 tabular-nums">{fmt(lin(t), 5)}</td>
                    <td className="py-1 tabular-nums">{fmt(expo(t), 5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted">Orange: linear (constant difference). Blue: exponential (constant ratio). To tell them apart in a table, check whether <em>differences</em> or <em>ratios</em> between neighbouring values stay constant.</p>
        </Card>
      </Section>

      <Section title="The exponential model">
        <Prose>
          <p>
            An exponential model is <code>y = a · b<sup>t</sup></code>. <strong>a</strong> is the starting amount (at t = 0) and <strong>b</strong> is the <strong>growth factor</strong> per time step. If something grows by 8% per year, each year’s amount is 108% of the last, so b = 1 + 0.08 = 1.08. If it decays by 8%, b = 1 − 0.08 = 0.92. So <strong>b &gt; 1 is growth and 0 &lt; b &lt; 1 is decay</strong>. Growth of 100% would double each step (b = 2).
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="a (start)" value={a} min={50} max={2000} step={50} onChange={setA} />
            <Slider label="% change per step" value={pct} min={-30} max={30} step={1} onChange={setPct} format={(v) => `${v > 0 ? '+' : ''}${v}%`} />
            <Slider label="Target amount" value={target} min={50} max={5000} step={50} onChange={setTarget} />
          </div>
          <p className="mt-3 text-ink">
            y = {a} · {fmt(m.b, 4)}<sup>t</sup> <span className="text-soft">({pct > 0 ? 'growth' : pct < 0 ? 'decay' : 'constant'})</span>
          </p>
          <div className="mt-2">
            <Plot xDomain={[0, tMax]} yDomain={[0, yMax]} label={`Graph of y = ${a} × ${fmt(m.b, 4)} to the power t`}>
              {({ sx, sy, x0, x1, y0, y1 }) => (
                <>
                  <path d={curvePath((t) => value(m, t), x0, x1, y0, y1, sx, sy, 400)} fill="none" strokeWidth="2.5" className="stroke-brand" />
                  <line x1={sx(x0)} x2={sx(x1)} y1={sy(target)} y2={sy(target)} strokeDasharray="5 4" className="stroke-warn" />
                  {reachable && tReach <= tMax && (
                    <>
                      <line x1={sx(tReach)} x2={sx(tReach)} y1={sy(0)} y2={sy(target)} strokeDasharray="3 3" className="stroke-warn" />
                      <circle cx={sx(tReach)} cy={sy(target)} r="5.5" className="fill-warn stroke-surface" strokeWidth="2" />
                    </>
                  )}
                </>
              )}
            </Plot>
          </div>
          <div className="mt-3 grid gap-3 text-sm text-soft sm:grid-cols-2">
            <p>
              {pct > 0 && <>Doubling time: t = ln 2 ÷ ln {fmt(m.b, 4)} = <strong className="text-ink">{fmt(doublingTime(m.b), 4)}</strong> steps. (The “rule of 72” estimates this as 72 ÷ {pct} = {fmt(72 / pct, 3)}.)</>}
              {pct < 0 && <>Half-life: t = ln 0.5 ÷ ln {fmt(m.b, 4)} = <strong className="text-ink">{fmt(halfLife(m.b), 4)}</strong> steps.</>}
              {pct === 0 && <>With 0% change the amount stays at {a} forever.</>}
            </p>
            <p aria-live="polite">
              {reachable ? (
                <>The amount reaches {target} at t = ln({target}/{a}) ÷ ln({fmt(m.b, 4)}) = <strong className="text-ink">{fmt(tReach, 4)}</strong>.</>
              ) : (
                <>With this starting value and rate the amount never reaches {target}: it {growing ? 'only grows beyond' : 'only shrinks below'} {a}.</>
              )}
            </p>
          </div>
        </Card>
      </Section>

      <Section title="Logarithms: asking “how long?”">
        <Prose>
          <p>
            To find an unknown <em>exponent</em> you need the inverse operation. <code>log<sub>b</sub>(x)</code> answers the question: <strong>“b to what power gives x?”</strong> So <code>log<sub>2</sub>(32) = 5</code> because 2⁵ = 32, and <code>log<sub>10</sub>(1000) = 3</code>.
          </p>
          <p>
            To solve <code>{a} · {fmt(m.b, 4)}<sup>t</sup> = {target}</code>: (1) divide both sides by {a}: <code>{fmt(m.b, 4)}<sup>t</sup> = {fmt(target / a, 4)}</code>. (2) Take the logarithm of both sides, using the power rule to bring the exponent down: <code>t · ln({fmt(m.b, 4)}) = ln({fmt(target / a, 4)})</code>. (3) Divide: <code>t = ln({fmt(target / a, 4)}) ÷ ln({fmt(m.b, 4)})</code>. That is exactly what the graph above did for you.
          </p>
        </Prose>
        <Card className="mt-3">
          <h3 className="text-sm font-semibold text-ink">The log laws, checked with your numbers</h3>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="x" value={lx} min={1} max={64} onChange={setLx} />
            <Slider label="y" value={ly} min={1} max={64} onChange={setLy} />
          </div>
          <ul className="mt-3 space-y-1.5 text-sm text-soft">
            <li>
              Product: log(x·y) = log x + log y → {fmt(logBase(10, lx * ly), 5)} = {fmt(logBase(10, lx), 5)} + {fmt(logBase(10, ly), 5)}
            </li>
            <li>
              Quotient: log(x/y) = log x − log y → {fmt(logBase(10, lx / ly), 5)} = {fmt(logBase(10, lx), 5)} − {fmt(logBase(10, ly), 5)}
            </li>
            <li>
              Power: log(x³) = 3 · log x → {fmt(logBase(10, lx ** 3), 5)} = 3 × {fmt(logBase(10, lx), 5)}
            </li>
            <li>
              Change of base: log<sub>2</sub>(x) = ln x ÷ ln 2 → {fmt(logBase(2, lx), 5)} = {fmt(Math.log(lx), 5)} ÷ {fmt(Math.log(2), 5)}
            </li>
          </ul>
          <p className="mt-2 text-xs text-muted">The laws work for any base. They turn multiplying into adding, and exponents into multipliers: that is why logs solve exponential equations.</p>
        </Card>
        <div className="mt-4">
          <Note title="Common mistakes" tone="warn">
            <p>
              Writing log(x + y) = log x + log y (it is the <em>product</em> that becomes a sum). Using 8 instead of 1.08 for 8% growth. Mixing time units: if b is per year, t is in years. Forgetting that you cannot take the log of zero or a negative number.
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Compound interest and the number e">
        <Prose>
          <p>
            Money that earns interest <em>on its interest</em> grows exponentially: <code>A = P(1 + r/n)<sup>nt</sup></code>, where r is the yearly rate, n is the number of compounding periods per year and t is in years. Compounding more often helps a little, but there is a ceiling. As n becomes huge, the result approaches <code>A = P·e<sup>rt</sup></code>, with <code>e ≈ 2.71828</code>: continuous compounding.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Principal P ($)" value={P} min={100} max={10000} step={100} onChange={setP} />
            <Slider label="Yearly rate" value={r} min={1} max={15} onChange={setR} format={(v) => `${v}%`} />
            <Slider label="Years" value={yrs} min={1} max={40} onChange={setYrs} />
          </div>
          <table className="mt-3 w-full max-w-lg border-collapse text-sm">
            <thead>
              <tr className="border-b border-line-strong text-left text-ink">
                <th className="py-1.5 pr-4">Compounded</th>
                <th className="py-1.5">Value after {yrs} years</th>
              </tr>
            </thead>
            <tbody>
              {freqs.map(([label, n]) => (
                <tr key={label} className="border-b border-line text-soft">
                  <td className="py-1.5 pr-4">{label}</td>
                  <td className="py-1.5 tabular-nums">${compound(P, r / 100, n, yrs).toFixed(2)}</td>
                </tr>
              ))}
              <tr className="text-soft">
                <td className="py-1.5 pr-4">continuously</td>
                <td className="py-1.5 tabular-nums">${continuous(P, r / 100, yrs).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <NumberQuestion
            number={1}
            prompt={<>A population of 500 grows by 4% per year. How many are there after 10 years (nearest whole number)?</>}
            answer={740}
            tolerance={1}
            hint="b = 1.04, so y = 500 · 1.04¹⁰."
            explain={<>500 × 1.04¹⁰ ≈ 500 × 1.4802 = 740.1, so about 740.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>How many years does money take to double at 5% growth per year (to 1 decimal place)?</>}
            answer={14.2}
            tolerance={0.1}
            hint="Solve 1.05ᵗ = 2 using logarithms."
            explain={<>t = ln 2 ÷ ln 1.05 = 0.6931 ÷ 0.04879 ≈ 14.2 years. The rule of 72 gives 72 ÷ 5 = 14.4, a good estimate.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>Which table shows exponential growth? (x: 0, 1, 2, 3)</>}
            options={['y: 3, 6, 9, 12', 'y: 3, 6, 12, 24', 'y: 3, 5, 8, 12', 'y: 3, 4, 5, 6']}
            answer={1}
            hint="Look for a constant ratio, not a constant difference."
            explain={<>3, 6, 12, 24 doubles each time (ratio 2). The first and last tables have constant differences (linear), and 3, 5, 8, 12 has differences 2, 3, 4 and ratios that change: neither.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>Carbon-14 has a half-life of 5730 years. What percent of it remains after 11 460 years?</>}
            answer={25}
            hint="How many half-lives is 11 460 years?"
            explain={<>11 460 ÷ 5730 = 2 half-lives. After one half-life 50% remains, after two 25%.</>}
          />
          <ChoiceQuestion
            number={5}
            prompt={<>What is <code>log₂(32)</code>?</>}
            options={['4', '5', '16', '64']}
            answer={1}
            hint="2 to what power equals 32?"
            explain={<>2⁵ = 32, so log₂(32) = 5.</>}
          />
          <NumberQuestion
            number={6}
            prompt={<>You invest $2000 at 6% per year compounded monthly. What is it worth after 3 years (nearest dollar)?</>}
            answer={2393}
            tolerance={1}
            hint="r/n = 0.06/12 = 0.005 and there are 36 periods."
            explain={<>A = 2000(1.005)³⁶ ≈ 2000 × 1.19668 = $2393.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
