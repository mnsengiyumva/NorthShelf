// One-dimensional collisions with a coefficient of restitution e (1 = elastic, 0 = perfectly inelastic).
export interface Body { m: number; u: number }

export function collide(a: Body, b: Body, e: number): { v1: number; v2: number } {
  const M = a.m + b.m
  const p = a.m * a.u + b.m * b.u
  return { v1: (p + b.m * e * (b.u - a.u)) / M, v2: (p + a.m * e * (a.u - b.u)) / M }
}
export const momentum = (m: number, v: number) => m * v
export const kinetic = (m: number, v: number) => 0.5 * m * v * v
export const totalP = (bs: Body[]) => bs.reduce((s, b) => s + b.m * b.u, 0)
export function energyLost(a: Body, b: Body, e: number) {
  const { v1, v2 } = collide(a, b, e)
  return kinetic(a.m, a.u) + kinetic(b.m, b.u) - kinetic(a.m, v1) - kinetic(b.m, v2)
}
/** Impulse delivered to body a, J = m (v - u), also the average force times contact time. */
export const impulseOnA = (a: Body, b: Body, e: number) => a.m * (collide(a, b, e).v1 - a.u)
/** Ballistic pendulum: bullet m (speed v) embeds in block M, then swings up a height h. */
export const pendulumHeight = (m: number, M: number, v: number, g = 9.81) => ((m * v) / (m + M)) ** 2 / (2 * g)
export const bulletSpeed = (m: number, M: number, h: number, g = 9.81) => ((m + M) / m) * Math.sqrt(2 * g * h)
