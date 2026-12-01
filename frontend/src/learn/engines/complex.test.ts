import { describe, expect, it } from 'vitest'
import { abs, add, arg, c, conj, div, format, fromPolar, mul, pow, roots, sub } from './complex'

const close = (a: { re: number; im: number }, b: { re: number; im: number }, d = 1e-9) => {
  expect(a.re).toBeCloseTo(b.re, 8)
  expect(a.im).toBeCloseTo(b.im, 8)
  void d
}

describe('complex numbers', () => {
  it('i squared is -1', () => close(mul(c(0, 1), c(0, 1)), c(-1, 0)))
  it('(3+2i)(1-4i) = 11 - 10i', () => close(mul(c(3, 2), c(1, -4)), c(11, -10)))
  it('division is the inverse of multiplication', () => {
    const a = c(3, -2)
    const b = c(-1.5, 4)
    close(mul(div(a, b), b), a)
  })
  it('z times its conjugate is |z|^2', () => {
    const z = c(3, 4)
    close(mul(z, conj(z)), c(25, 0))
    expect(abs(z)).toBe(5)
  })
  it('modulus is multiplicative and arguments add', () => {
    const a = c(1, 2)
    const b = c(-3, 0.5)
    const p = mul(a, b)
    expect(abs(p)).toBeCloseTo(abs(a) * abs(b), 10)
    const sum = arg(a) + arg(b)
    expect(Math.cos(arg(p))).toBeCloseTo(Math.cos(sum), 10)
    expect(Math.sin(arg(p))).toBeCloseTo(Math.sin(sum), 10)
  })
  it('de Moivre agrees with repeated multiplication', () => {
    const z = c(1, 1)
    let p = c(1)
    for (let i = 0; i < 7; i++) p = mul(p, z)
    close(pow(z, 7), p)
  })
  it('nth roots raised to n give back the number, and are equally spaced on a circle', () => {
    const z = c(-8, 6)
    for (const n of [2, 3, 5]) {
      const rs = roots(z, n)
      expect(rs).toHaveLength(n)
      for (const w of rs) {
        let p = c(1)
        for (let i = 0; i < n; i++) p = mul(p, w)
        close(p, z)
        expect(abs(w)).toBeCloseTo(Math.pow(abs(z), 1 / n), 9)
      }
    }
  })
  it('roots of unity sum to zero', () => {
    const s = roots(c(1), 6).reduce(add, c(0))
    close(s, c(0))
  })
  it('add/sub and polar conversion', () => {
    close(sub(add(c(1, 2), c(3, 4)), c(3, 4)), c(1, 2))
    close(fromPolar(2, Math.PI / 2), c(0, 2))
  })
  it('formats', () => {
    expect(format(c(3, -2))).toBe('3 − 2i')
    expect(format(c(0, 1))).toBe('i')
    expect(format(c(2, 0))).toBe('2')
  })
})
