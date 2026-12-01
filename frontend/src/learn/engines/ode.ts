// A small fourth-order Runge-Kutta integrator for systems of ordinary differential equations.
export type Deriv = (t: number, y: number[]) => number[]

export function rk4(f: Deriv, y0: number[], t0: number, t1: number, steps: number): { t: number[]; y: number[][] } {
  const h = (t1 - t0) / steps
  const t = [t0]
  const y = [y0.slice()]
  let cur = y0.slice()
  let time = t0
  const add = (a: number[], b: number[], s: number) => a.map((v, i) => v + s * b[i])
  for (let i = 0; i < steps; i++) {
    const k1 = f(time, cur)
    const k2 = f(time + h / 2, add(cur, k1, h / 2))
    const k3 = f(time + h / 2, add(cur, k2, h / 2))
    const k4 = f(time + h, add(cur, k3, h))
    cur = cur.map((v, j) => v + (h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) / 6)
    time += h
    t.push(time)
    y.push(cur.slice())
  }
  return { t, y }
}
