import { useState } from 'react'
import ModuleShell, { Card, Note, Prose, Section } from '../components/ModuleShell'
import { ChoiceQuestion, NumberQuestion } from '../components/Questions'
import Plot from '../components/Plot'
import Slider from '../components/Slider'
import { abs, arg, c, conj, format, fromPolar, mul, roots } from '../engines/complex'
import { fmt } from '../engines/derivatives'
import { moduleBySlug } from '../modules'

const meta = moduleBySlug('complex-numbers')!

const deg = (r: number) => (r * 180) / Math.PI

function Arrow({ sx, sy, z, cls, label }: { sx: (x: number) => number; sy: (y: number) => number; z: { re: number; im: number }; cls: string; label: string }) {
  return (
    <g>
      <line x1={sx(0)} y1={sy(0)} x2={sx(z.re)} y2={sy(z.im)} strokeWidth="2.5" className={cls} />
      <circle cx={sx(z.re)} cy={sy(z.im)} r="5" className={cls.replace('stroke-', 'fill-')} />
      <text x={sx(z.re) + 8} y={sy(z.im) - 8} className="fill-ink text-[11px]">{label}</text>
    </g>
  )
}

export default function ComplexModule() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(1)
  const [r2, setR2] = useState(1.5)
  const [t2, setT2] = useState(60)
  const [n, setN] = useState(5)
  const z = c(a, b)
  const w = fromPolar(r2, (t2 * Math.PI) / 180)
  const p = mul(z, w)
  const rs = roots(z, n)

  return (
    <ModuleShell meta={meta}>
      <Section title="Why invent i?">
        <Prose>
          <p>
            No real number squares to −1, so x² = −1 has no solution on the number line. Mathematicians simply defined <strong>i</strong> with i² = −1. A <strong>complex number</strong> is a + bi, with real part a and imaginary part b. This is not a trick: complex numbers are needed to describe electrical engineering (AC circuits), quantum mechanics, signal processing and rotations.
          </p>
          <p>
            The key idea is geometric: draw a + bi as the point (a, b) in the <strong>complex plane</strong>, with the real axis horizontal and the imaginary axis vertical. Adding complex numbers is vector addition. Multiplying them turns out to be <em>rotation and scaling</em>.
          </p>
        </Prose>
      </Section>

      <Section title="Experiment: the complex plane">
        <Card>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="Real part a" value={a} min={-4} max={4} step={0.5} onChange={setA} width="w-36" />
            <Slider label="Imaginary part b" value={b} min={-4} max={4} step={0.5} onChange={setB} width="w-36" />
          </div>
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-2">
            <Plot xDomain={[-5, 5]} yDomain={[-5, 5]} height={300} width={300} label="Complex plane with z and its conjugate">
              {({ sx, sy }) => (
                <>
                  <line x1={sx(-5)} x2={sx(5)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                  <line x1={sx(0)} x2={sx(0)} y1={sy(-5)} y2={sy(5)} className="stroke-muted" />
                  <ellipse cx={sx(0)} cy={sy(0)} rx={sx(abs(z)) - sx(0)} ry={sy(0) - sy(abs(z))} fill="none" strokeDasharray="3 4" className="stroke-muted" />
                  <Arrow sx={sx} sy={sy} z={z} cls="stroke-brand" label="z" />
                  <Arrow sx={sx} sy={sy} z={conj(z)} cls="stroke-warn" label="z̄" />
                </>
              )}
            </Plot>
            <div className="space-y-1 text-sm text-soft tabular-nums">
              <p>z = <strong className="text-ink">{format(z)}</strong></p>
              <p>Modulus |z| = √(a² + b²) = <strong className="text-ink">{fmt(abs(z), 4)}</strong></p>
              <p>Argument θ = atan2(b, a) = <strong className="text-ink">{fmt(deg(arg(z)), 4)}°</strong></p>
              <p>Polar form: z = {fmt(abs(z), 4)}(cos {fmt(deg(arg(z)), 3)}° + i sin {fmt(deg(arg(z)), 3)}°)</p>
              <p>Conjugate z̄ = <strong className="text-ink">{format(conj(z))}</strong> (reflection in the real axis)</p>
              <p>z · z̄ = a² + b² = <strong className="text-ink">{fmt(a * a + b * b, 4)}</strong>, always a real number</p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Multiplication is rotation and scaling">
        <Prose>
          <p>
            In polar form, <strong>multiply the moduli and add the arguments</strong>: |zw| = |z||w| and arg(zw) = arg z + arg w. Multiplying by i is a 90° turn, which is why i² = −1 (two quarter turns make a half turn). Dividing subtracts arguments.
          </p>
        </Prose>
        <Card className="mt-3">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Slider label="|w|" value={r2} min={0.25} max={3} step={0.25} onChange={setR2} width="w-36" />
            <Slider label="arg w (degrees)" value={t2} min={-180} max={180} step={5} onChange={setT2} width="w-48" />
          </div>
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-2">
            <Plot xDomain={[-8, 8]} yDomain={[-8, 8]} height={300} width={300} label="z, w and their product">
              {({ sx, sy }) => (
                <>
                  <line x1={sx(-8)} x2={sx(8)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                  <line x1={sx(0)} x2={sx(0)} y1={sy(-8)} y2={sy(8)} className="stroke-muted" />
                  <Arrow sx={sx} sy={sy} z={z} cls="stroke-brand" label="z" />
                  <Arrow sx={sx} sy={sy} z={w} cls="stroke-ok" label="w" />
                  <Arrow sx={sx} sy={sy} z={p} cls="stroke-warn" label="zw" />
                </>
              )}
            </Plot>
            <div className="space-y-1 text-sm text-soft tabular-nums">
              <p>|z||w| = {fmt(abs(z), 3)} × {fmt(abs(w), 3)} = <strong className="text-ink">{fmt(abs(z) * abs(w), 4)}</strong> = |zw| = {fmt(abs(p), 4)} ✓</p>
              <p>arg z + arg w = {fmt(deg(arg(z)), 3)}° + {fmt(deg(arg(w)), 3)}° = <strong className="text-ink">{fmt(deg(arg(z)) + deg(arg(w)), 4)}°</strong> (mod 360°)</p>
              <p>zw = <strong className="text-ink">{format(p)}</strong></p>
              <p className="pt-2 text-xs text-muted">Check with algebra: (a + bi)(c + di) = (ac − bd) + (ad + bc)i.</p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Roots: z has n different nth roots">
        <Prose>
          <p>
            Every nonzero complex number has exactly n nth roots. They all have modulus |z|<sup>1/n</sup> and their arguments are (θ + 360°k)/n for k = 0, 1, …, n − 1. They sit at the corners of a <strong>regular polygon</strong> centred on 0. This is why x⁵ = 1 has five solutions (one real, four complex) and every polynomial of degree n has n roots in the complex numbers.
          </p>
        </Prose>
        <Card className="mt-3">
          <Slider label="n (number of roots)" value={n} min={2} max={8} onChange={setN} width="w-48" />
          <div className="mt-3 grid items-center gap-4 lg:grid-cols-2">
            <Plot xDomain={[-3, 3]} yDomain={[-3, 3]} height={300} width={300} label={`The ${n} roots of z`}>
              {({ sx, sy }) => (
                <>
                  <line x1={sx(-3)} x2={sx(3)} y1={sy(0)} y2={sy(0)} className="stroke-muted" />
                  <line x1={sx(0)} x2={sx(0)} y1={sy(-3)} y2={sy(3)} className="stroke-muted" />
                  <polygon points={rs.map((q) => `${sx(q.re)},${sy(q.im)}`).join(' ')} fill="none" strokeWidth="1.5" className="stroke-brand" opacity="0.5" />
                  {rs.map((q, i) => <circle key={i} cx={sx(q.re)} cy={sy(q.im)} r="5" className="fill-brand" />)}
                  <circle cx={sx(a)} cy={sy(b)} r="5" className="fill-warn" />
                </>
              )}
            </Plot>
            <div className="space-y-1 text-sm text-soft tabular-nums">
              <p>Roots of z = {format(z)} (orange point):</p>
              {rs.map((q, i) => <p key={i}>k = {i}: <strong className="text-ink">{format(q)}</strong></p>)}
              <p className="text-xs text-muted">Each root has modulus {fmt(Math.pow(abs(z), 1 / n), 4)} and the angles are {fmt(360 / n, 4)}° apart.</p>
            </div>
          </div>
        </Card>
        <div className="mt-3">
          <Note title="Common mistakes" tone="warn">
            <p>
              Writing √(−4) = −2 or ±2 instead of 2i. Forgetting to multiply out i² = −1 (so i² is not “i squared stays i²”). Taking the conjugate and changing the real part instead of the sign of the imaginary part. Reading the argument from arctan(b/a) without checking the quadrant (use atan2, or add 180° when a &lt; 0).
            </p>
          </Note>
        </div>
      </Section>

      <Section title="Check your understanding">
        <div className="space-y-4">
          <ChoiceQuestion
            number={1}
            prompt={<>What is (2 + 3i)(1 − i)?</>}
            options={['5 + i', '−1 + 5i', '2 − 3i', '5 + 5i']}
            answer={0}
            hint="Expand: 2 − 2i + 3i − 3i². Remember i² = −1."
            explain={<>2 − 2i + 3i − 3i² = 2 + i + 3 = 5 + i.</>}
          />
          <NumberQuestion
            number={2}
            prompt={<>What is the modulus |3 + 4i|?</>}
            answer={5}
            hint="√(3² + 4²)."
            explain={<>√(9 + 16) = √25 = 5.</>}
          />
          <NumberQuestion
            number={3}
            prompt={<>z has modulus 2 and argument 30°, and w has modulus 3 and argument 40°. What is the argument of zw (degrees)?</>}
            answer={70}
            hint="Arguments add when multiplying."
            explain={<>30° + 40° = 70°. The modulus of zw is 2 × 3 = 6.</>}
          />
          <NumberQuestion
            number={4}
            prompt={<>How many distinct complex solutions does x⁶ = 1 have?</>}
            answer={6}
            hint="Every nonzero number has exactly n nth roots."
            explain={<>Six: the sixth roots of unity at 0°, 60°, 120°, 180°, 240°, 300° around the unit circle.</>}
          />
        </div>
      </Section>
    </ModuleShell>
  )
}
