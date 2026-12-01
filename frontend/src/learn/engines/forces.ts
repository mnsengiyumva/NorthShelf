// A block on an incline, with friction and an optional applied force along the slope.
export const G = 9.8

export interface Incline {
  m: number // kg
  angle: number // degrees
  muS: number // static friction coefficient
  muK: number // kinetic friction coefficient (<= muS)
  applied: number // N along the slope, positive = up the slope
  g?: number
}

export interface Result {
  weight: number
  alongSlope: number // component of weight down the slope
  intoSlope: number // component of weight into the surface
  normal: number
  /** net force along the slope WITHOUT friction (positive up the slope) */
  pull: number
  state: 'rest' | 'up' | 'down'
  friction: number // signed, positive = up the slope
  frictionMax: number
  net: number
  a: number // along slope, positive up the slope
}

const rad = (d: number) => (d * Math.PI) / 180

export function analyse(p: Incline): Result {
  const g = p.g ?? G
  const th = rad(p.angle)
  const weight = p.m * g
  const alongSlope = weight * Math.sin(th)
  const intoSlope = weight * Math.cos(th)
  const normal = intoSlope // the applied force is parallel to the slope, so it does not change N
  const pull = p.applied - alongSlope
  const frictionMax = p.muS * normal
  if (Math.abs(pull) <= frictionMax) {
    return { weight, alongSlope, intoSlope, normal, pull, state: 'rest', friction: -pull, frictionMax, net: 0, a: 0 }
  }
  const dir = pull > 0 ? 1 : -1 // direction of motion
  const friction = -dir * p.muK * normal
  const net = pull + friction
  return { weight, alongSlope, intoSlope, normal, pull, state: dir > 0 ? 'up' : 'down', friction, frictionMax, net, a: net / p.m }
}

/** Smallest angle (degrees) at which a block with static coefficient muS starts to slide: tan(theta) = muS. */
export const criticalAngle = (muS: number) => (Math.atan(muS) * 180) / Math.PI

/** Free-body force vectors in the slope frame (x along the slope upward, y away from the surface). */
export function slopeVectors(p: Incline) {
  const r = analyse(p)
  return {
    weight: { x: -r.alongSlope, y: -r.intoSlope },
    normal: { x: 0, y: r.normal },
    friction: { x: r.friction, y: 0 },
    applied: { x: p.applied, y: 0 },
  }
}

/** The same vectors in the ordinary horizontal/vertical frame, used to check that they cancel at rest. */
export function groundVectors(p: Incline) {
  const th = rad(p.angle)
  const v = slopeVectors(p)
  const rot = ({ x, y }: { x: number; y: number }) => ({ x: x * Math.cos(th) - y * Math.sin(th), y: x * Math.sin(th) + y * Math.cos(th) })
  return { weight: rot(v.weight), normal: rot(v.normal), friction: rot(v.friction), applied: rot(v.applied) }
}
