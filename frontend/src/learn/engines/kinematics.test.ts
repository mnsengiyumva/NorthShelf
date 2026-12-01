import { describe, expect, it } from 'vitest'
import { distanceTravelled, equationFor, PRESETS, sample, solveSuvat, stateAt, totalTime, type Suvat, type SuvatKey } from './kinematics'

const rnd = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)

describe('kinematics graphs', () => {
  it('velocity is the slope of position and position is the area under velocity', () => {
    for (const p of PRESETS) {
      const T = totalTime(p.motion)
      const h = 1e-5
      for (let i = 1; i < 30; i++) {
        const t = (T * i) / 30 + 1e-3 // avoid exact segment joins
        const slope = (stateAt(p.motion, t + h).x - stateAt(p.motion, t - h).x) / (2 * h)
        expect(slope).toBeCloseTo(stateAt(p.motion, t).v, 3)
      }
      // trapezoid area under v(t) from 0 to T equals x(T) - x(0)
      const n = 20000
      let area = 0
      for (let i = 0; i < n; i++) area += ((stateAt(p.motion, (T * i) / n).v + stateAt(p.motion, (T * (i + 1)) / n).v) / 2) * (T / n)
      expect(area).toBeCloseTo(stateAt(p.motion, T).x - p.motion.x0, 3)
    }
  })
  it('acceleration is the slope of velocity within a segment', () => {
    const m = PRESETS[0].motion
    expect((stateAt(m, 3).v - stateAt(m, 2).v) / 1).toBeCloseTo(2, 12)
    expect(stateAt(m, 7).v).toBeCloseTo(10, 12)
    expect(stateAt(m, totalTime(m)).v).toBeCloseTo(0, 12)
  })
  it('position and velocity are continuous at segment boundaries', () => {
    for (const p of PRESETS) {
      let t = 0
      for (const g of p.motion.segments.slice(0, -1)) {
        t += g.dur
        const a = stateAt(p.motion, t - 1e-9)
        const b = stateAt(p.motion, t + 1e-9)
        expect(Math.abs(a.x - b.x)).toBeLessThan(1e-6)
        expect(Math.abs(a.v - b.v)).toBeLessThan(1e-6)
      }
    }
  })
  it('displacement and distance differ when the object turns around', () => {
    const turn = PRESETS[2].motion
    const T = totalTime(turn)
    const disp = stateAt(turn, T).x - turn.x0
    expect(distanceTravelled(turn)).toBeGreaterThan(Math.abs(disp) + 1)
    const car = PRESETS[0].motion
    expect(distanceTravelled(car)).toBeCloseTo(stateAt(car, totalTime(car)).x, 2)
    expect(sample(car, 10).length).toBe(11)
  })
  it('the ball reaches its highest point where v = 0, with a still -9.8', () => {
    const ball = PRESETS[1].motion
    const top = stateAt(ball, 20 / 9.8)
    expect(top.v).toBeCloseTo(0, 9)
    expect(top.a).toBe(-9.8)
    expect(top.x).toBeCloseTo(400 / (2 * 9.8), 9)
  })
})

describe('suvat solver', () => {
  const ALL: SuvatKey[] = ['s', 'u', 'v', 'a', 't']
  const triples: SuvatKey[][] = []
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) for (let k = j + 1; k < 5; k++) triples.push([ALL[i], ALL[j], ALL[k]])

  it('every combination of three knowns recovers the true motion, and all answers satisfy all equations', () => {
    const r = rnd(5)
    for (let n = 0; n < 300; n++) {
      const u = r() * 20 - 5
      const a = (r() > 0.5 ? 1 : -1) * (0.5 + r() * 5)
      const t = 0.5 + r() * 8
      const truth: Suvat = { u, a, t, v: u + a * t, s: u * t + 0.5 * a * t * t }
      for (const tri of triples) {
        const known: Partial<Suvat> = {}
        for (const k of tri) known[k] = truth[k]
        const sols = solveSuvat(known)
        expect(sols.length, tri.join('')).toBeGreaterThan(0)
        let found = false
        for (const s of sols) {
          // all five equations hold
          expect(s.v).toBeCloseTo(s.u + s.a * s.t, 6)
          expect(s.s).toBeCloseTo(((s.u + s.v) / 2) * s.t, 6)
          expect(s.s).toBeCloseTo(s.u * s.t + 0.5 * s.a * s.t * s.t, 6)
          expect(s.v * s.v).toBeCloseTo(s.u * s.u + 2 * s.a * s.s, 5)
          if (ALL.every((k) => Math.abs(s[k] - truth[k]) < 1e-5 * (1 + Math.abs(truth[k])))) found = true
        }
        // ambiguous combinations may return the other root; the truth must be among the answers unless t would be negative
        if (truth.t >= 0) expect(found, tri.join('')).toBe(true)
      }
    }
  })
  it('two answers appear for (u, a, s): the ball passes the same height going up and coming down', () => {
    const sols = solveSuvat({ u: 20, a: -9.8, s: 10 })
    expect(sols.length).toBe(2)
    expect(sols.map((x) => +x.t.toFixed(3)).sort()).toEqual([0.583, 3.498])
    expect(solveSuvat({ u: 20, a: -9.8, s: 100 })).toEqual([])
  })
  it('names the equation', () => {
    expect(equationFor(['u', 'a', 's'])).toContain('v² = u² + 2as')
    expect(solveSuvat({ u: 1, a: 2 })).toEqual([])
  })
})
