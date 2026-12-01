import { describe, expect, it } from 'vitest'
import { bulletSpeed, collide, energyLost, impulseOnA, kinetic, pendulumHeight, totalP } from './momentum'

const A = { m: 2, u: 5 }
const B = { m: 3, u: -1 }

describe('momentum and collisions', () => {
  it('momentum is conserved for any restitution', () => {
    for (const e of [0, 0.3, 0.7, 1]) {
      const { v1, v2 } = collide(A, B, e)
      expect(A.m * v1 + B.m * v2).toBeCloseTo(totalP([A, B]), 10)
    }
  })
  it('elastic: kinetic energy conserved and relative speed reverses', () => {
    const { v1, v2 } = collide(A, B, 1)
    expect(kinetic(A.m, v1) + kinetic(B.m, v2)).toBeCloseTo(kinetic(A.m, A.u) + kinetic(B.m, B.u), 10)
    expect(v2 - v1).toBeCloseTo(-(B.u - A.u), 10)
  })
  it('perfectly inelastic: objects stick at the centre-of-mass velocity', () => {
    const { v1, v2 } = collide(A, B, 0)
    expect(v1).toBeCloseTo(v2, 12)
    expect(v1).toBeCloseTo(totalP([A, B]) / 5, 12)
  })
  it('matches solving the two equations (momentum, restitution) directly', () => {
    const e = 0.6
    // v1 m1 + v2 m2 = p ; v2 - v1 = -e (u2 - u1)  -> substitute
    const p = totalP([A, B])
    const rel = -e * (B.u - A.u)
    const v1 = (p - B.m * rel) / (A.m + B.m)
    const v2 = v1 + rel
    const r = collide(A, B, e)
    expect(r.v1).toBeCloseTo(v1, 12)
    expect(r.v2).toBeCloseTo(v2, 12)
  })
  it('energy loss is zero when elastic and largest when inelastic', () => {
    expect(energyLost(A, B, 1)).toBeCloseTo(0, 10)
    expect(energyLost(A, B, 0)).toBeGreaterThan(energyLost(A, B, 0.5))
    // known result: loss = (1/2) mu (1 - e^2) (u1 - u2)^2, reduced mass mu
    const mu = (A.m * B.m) / (A.m + B.m)
    expect(energyLost(A, B, 0.5)).toBeCloseTo(0.5 * mu * (1 - 0.25) * 36, 10)
  })
  it('equal masses swap velocities in an elastic collision', () => {
    const r = collide({ m: 1, u: 4 }, { m: 1, u: 0 }, 1)
    expect(r.v1).toBeCloseTo(0, 12)
    expect(r.v2).toBeCloseTo(4, 12)
  })
  it('impulse equals change in momentum and is equal and opposite on the partner', () => {
    const J = impulseOnA(A, B, 0.8)
    const { v2 } = collide(A, B, 0.8)
    expect(J).toBeCloseTo(-B.m * (v2 - B.u), 10)
  })
  it('ballistic pendulum round trip', () => {
    const h = pendulumHeight(0.01, 2, 400)
    expect(bulletSpeed(0.01, 2, h)).toBeCloseTo(400, 8)
  })
})
