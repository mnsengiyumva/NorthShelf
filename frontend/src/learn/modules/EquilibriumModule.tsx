import { useState } from 'react'
import { btnPrimary, btnSecondary } from '../../ui'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Slider from '../components/Slider'
import { fmt } from '../engines/derivatives'
import { PRESETS, quotient, solveEquilibrium, type Conc } from '../engines/equilibrium'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('chemical-equilibrium')!

export default function EquilibriumModule() {
  const [pid, setPid] = useState('haber')
  const preset = PRESETS.find((p) => p.id === pid)!
  const [logK, setLogK] = useState(Math.log10(preset.rxn.K))
  const rxn = { ...preset.rxn, K: Math.pow(10, logK) }
  const [mix, setMix] = useState<Conc>(preset.start)
  const [history, setHistory] = useState<string[]>([])
  const res = solveEquilibrium(rxn, mix)
  const Q = quotient(rxn, mix)
  const names = preset.names
  const used = [0, 1, 2, 3].filter((i) => [rxn.a, rxn.b, rxn.c, rxn.d][i] > 0)
  const coeff = [rxn.a, rxn.b, rxn.c, rxn.d]
  const maxC = Math.max(...mix, ...res.eq, 0.5)
  const atEq = res.direction === 'at equilibrium'

  const pick = (id: string) => {
    const p = PRESETS.find((x) => x.id === id)!
    setPid(id)
    setLogK(Math.log10(p.rxn.K))
    setMix(p.start)
    setHistory([])
  }
  const settle = () => {
    setHistory((h) => [...h, `Reached equilibrium (shifted ${res.direction}).`])
    setMix(res.eq)
  }
  const disturb = (label: string, f: (m: Conc) => Conc) => {
    setHistory((h) => [...h, label])
    setMix(f(mix))
  }

  const sp = (i: number) => names[i]
  const eqn = [0, 1].filter((i) => coeff[i] > 0).map((i) => `${coeff[i] > 1 ? coeff[i] + ' ' : ''}${sp(i)}`).join(' + ') + ' ⇌ ' + [2, 3].filter((i) => coeff[i] > 0).map((i) => `${coeff[i] > 1 ? coeff[i] + ' ' : ''}${sp(i)}`).join(' + ')
  const kExpr = `K = ${[2, 3].filter((i) => coeff[i] > 0).map((i) => `[${sp(i)}]${coeff[i] > 1 ? '^' + coeff[i] : ''}`).join('')} / ${[0, 1].filter((i) => coeff[i] > 0).map((i) => `[${sp(i)}]${coeff[i] > 1 ? '^' + coeff[i] : ''}`).join('')}`

  return (
    <ModuleShell meta={meta}>
      <Section title="Reactions that go both ways">
        <Prose>
          <p>
            Many reactions are <strong>reversible</strong>: reactants form products, but products also turn back into reactants. Start with only reactants and the forward reaction runs fast at first, while the reverse reaction is slow because there are few products. As products build up, the reverse rate rises and the forward rate falls, until the two rates are <strong>equal</strong>. From then on the concentrations stop changing. That is <strong>equilibrium</strong>: not “nothing is happening”, but “both reactions are happening at the same rate”.
          </p>
          <p>
            The balance point is described by the <strong>equilibrium constant K</strong>. For <code>a A + b B ⇌ c C + d D</code>:
          </p>
          <p className="text-ink">K = [C]<sup>c</sup>[D]<sup>d</sup> / ([A]<sup>a</sup>[B]<sup>b</sup>) (concentrations at equilibrium)</p>
          <p>
            A large K (≫ 1) means the equilibrium mixture is mostly products. A small K (≪ 1) means mostly reactants. K depends on temperature only.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: find the equilibrium">
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Reaction">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === pid} className={`${btnSecondary} ${p.id === pid ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => pick(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        <p className="mb-3 text-sm text-soft">{preset.note}</p>
        <Card>
          <p className="text-lg text-ink">{eqn}</p>
          <p className="mt-1 text-sm text-soft">{kExpr}</p>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="K" value={logK} min={-3} max={4} step={0.1} onChange={setLogK} format={() => fmt(rxn.K, 3)} />
            {used.map((i) => (
              <Slider key={i} label={`[${sp(i)}] (M)`} value={mix[i]} min={0} max={4} step={0.1} width="w-36" onChange={(v) => setMix(mix.map((c, j) => (j === i ? v : c)) as Conc)} format={(v) => v.toFixed(2)} />
            ))}
          </div>
        </Card>

        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <Card>
            <h3 className="text-sm font-semibold text-ink">Now → at equilibrium</h3>
            <div className="mt-2 space-y-3">
              {used.map((i) => (
                <div key={i}>
                  <p className="text-xs text-muted tabular-nums">{sp(i)}: {fmt(mix[i], 4)} M → <strong className="text-ink">{fmt(res.eq[i], 4)} M</strong></p>
                  <div className="relative mt-1 h-3 w-full rounded bg-line">
                    <div className="absolute inset-y-0 left-0 rounded bg-muted" style={{ width: `${(mix[i] / maxC) * 100}%`, opacity: 0.5 }} />
                    <div className="absolute inset-y-0 left-0 rounded border-r-2 border-warn bg-brand" style={{ width: `${(res.eq[i] / maxC) * 100}%`, mixBlendMode: 'multiply' }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-muted">Grey: the current mixture. Blue: where it will settle.</p>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold text-ink">Compare Q with K</h3>
            <p className="mt-1 text-sm tabular-nums text-soft">
              Q (right now) = <strong className="text-ink">{Number.isFinite(Q) ? fmt(Q, 4) : '∞'}</strong>, K = <strong className="text-ink">{fmt(rxn.K, 4)}</strong>
            </p>
            <p className="mt-2 font-semibold text-ink" aria-live="polite">
              {atEq ? 'Q = K: already at equilibrium. Nothing changes.' : res.direction === 'forward' ? 'Q < K: too many reactants. The reaction shifts RIGHT (toward products).' : 'Q > K: too many products. The reaction shifts LEFT (toward reactants).'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnPrimary} onClick={settle} disabled={atEq}>
                Let it reach equilibrium
              </button>
              <button type="button" className={btnSecondary} onClick={() => { setMix(preset.start); setHistory([]) }}>
                Reset mixture
              </button>
            </div>
          </Card>
        </div>

        <Card className="mt-4">
          <h3 className="text-sm font-semibold text-ink">ICE table (Initial, Change, Equilibrium)</h3>
          <table className="mt-2 w-full max-w-xl border-collapse text-sm">
            <thead>
              <tr className="border-b border-line-strong text-left text-ink">
                <th className="py-1.5 pr-3" />
                {used.map((i) => <th key={i} className="py-1.5 pr-3">[{sp(i)}]</th>)}
              </tr>
            </thead>
            <tbody className="tabular-nums text-soft">
              <tr className="border-b border-line"><td className="py-1.5 pr-3 text-ink">Initial</td>{used.map((i) => <td key={i} className="py-1.5 pr-3">{fmt(mix[i], 4)}</td>)}</tr>
              <tr className="border-b border-line"><td className="py-1.5 pr-3 text-ink">Change</td>{used.map((i) => <td key={i} className="py-1.5 pr-3">{i < 2 ? '−' : '+'}{coeff[i] > 1 ? coeff[i] : ''}x = {fmt((i < 2 ? -1 : 1) * coeff[i] * res.xi, 4)}</td>)}</tr>
              <tr><td className="py-1.5 pr-3 text-ink">Equilibrium</td>{used.map((i) => <td key={i} className="py-1.5 pr-3 font-semibold text-ink">{fmt(res.eq[i], 4)}</td>)}</tr>
            </tbody>
          </table>
          <p className="mt-2 text-xs text-muted">x = {fmt(res.xi, 4)} is the “extent of reaction”. Each species changes by its coefficient times x. Substituting the equilibrium column into K gives back K: {fmt(quotient(rxn, res.eq), 4)}.</p>
        </Card>
      </Section>

      <Section title="Le Chatelier: disturb it and watch it respond">
        <Prose>
          <p>
            <strong>Le Chatelier’s principle:</strong> if you disturb a system at equilibrium, it shifts in the direction that partly undoes the disturbance. The Q-versus-K comparison shows <em>why</em>: a disturbance changes Q but not K, so the reaction must run until Q returns to K. First click “Let it reach equilibrium”, then try the disturbances.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnSecondary} onClick={() => disturb(`Added 1 M of ${sp(0)}.`, (m) => [m[0] + 1, m[1], m[2], m[3]])}>
              Add 1 M of {sp(0)}
            </button>
            <button type="button" className={btnSecondary} onClick={() => disturb(`Removed half of ${sp(2)}.`, (m) => [m[0], m[1], m[2] / 2, m[3]])}>
              Remove half of {sp(2)}
            </button>
            {rxn.a + rxn.b !== rxn.c + rxn.d && (
              <>
                <button type="button" className={btnSecondary} onClick={() => disturb('Halved the volume (all concentrations doubled).', (m) => m.map((c) => c * 2) as Conc)}>
                  Halve the volume
                </button>
                <button type="button" className={btnSecondary} onClick={() => disturb('Doubled the volume (all concentrations halved).', (m) => m.map((c) => c / 2) as Conc)}>
                  Double the volume
                </button>
              </>
            )}
          </div>
          {history.length > 0 && (
            <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-soft">
              {history.map((h, i) => <li key={i}>{h}</li>)}
            </ol>
          )}
          <p className="mt-3 text-sm text-soft">
            {rxn.a + rxn.b === rxn.c + rxn.d
              ? 'This reaction has the same number of gas molecules on each side, so changing the volume does not shift it (the volume buttons are hidden).'
              : `Left side: ${rxn.a + rxn.b} molecules of gas. Right side: ${rxn.c + rxn.d}. Squeezing the system (smaller volume, higher pressure) favours the side with fewer molecules.`}
          </p>
        </Card>
        <div className="mt-4 space-y-3">
          <Note title="What changes K, and what does not">
            <p>
              Adding or removing a species, changing the volume or pressure, or adding a catalyst changes where the system sits <em>relative</em> to equilibrium (or how fast it gets there) but never changes K. Only <strong>temperature</strong> changes K: for an endothermic reaction (heat as a reactant) heating increases K; for an exothermic reaction heating decreases K. A catalyst speeds up both directions equally, so it reaches equilibrium sooner but does not change the equilibrium mixture.
            </p>
          </Note>
          <Note title="Common mistakes" tone="warn">
            <p>
              Putting reactants on top in K (it is products over reactants). Including pure solids and liquids (they are left out). Thinking equilibrium means equal concentrations (it means equal rates). Forgetting to raise each concentration to the power of its coefficient. Using initial concentrations in K instead of equilibrium ones (those give Q).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>For A ⇌ B with K = 4, the mixture has [A] = 1 M and [B] = 2 M. Which way does it shift?</>}
            options={['Toward B (forward)', 'Toward A (reverse)', 'It is at equilibrium', 'It cannot be determined']}
            answer={0}
            hint="Compute Q = [B]/[A] and compare it with K."
            explain={<>Q = 2/1 = 2, which is smaller than K = 4. Q &lt; K means too many reactants for equilibrium, so the reaction shifts forward (toward B) until [B]/[A] = 4.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>For A ⇌ B with K = 4, starting with 1.0 M A and no B, what is [B] at equilibrium (M)?</>}
            answer={0.8}
            tolerance={0.01}
            hint="Let x be the amount that reacts: [A] = 1 − x, [B] = x, and x/(1 − x) = 4."
            explain={<>x = 4(1 − x) gives 5x = 4, so x = 0.8. At equilibrium [B] = 0.8 M and [A] = 0.2 M: ratio 4 ✓.</>}
          />
          <ChoiceQuestion
            number={3}
            prompt={<>N₂ + 3 H₂ ⇌ 2 NH₃ is at equilibrium. You increase the pressure by compressing the container. The equilibrium shifts…</>}
            options={['To the left (more N₂ and H₂)', 'To the right (more NH₃)', 'It does not shift', 'K increases']}
            answer={1}
            hint="Count gas molecules on each side. Which side has fewer?"
            explain={<>The left has 4 molecules of gas, the right has 2. Compression raises pressure, so the system shifts toward the side with fewer molecules: right, making more NH₃. K itself does not change.</>}
          />
          <ChoiceQuestion
            number={4}
            prompt={<>A catalyst is added to a reaction at equilibrium. What happens to the equilibrium concentrations?</>}
            options={['Products increase', 'Reactants increase', 'They do not change', 'K increases']}
            answer={2}
            hint="A catalyst speeds up the forward and reverse reactions equally."
            explain={<>A catalyst lowers the energy barrier in both directions equally, so equilibrium is reached faster but at the same composition. K does not change.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
