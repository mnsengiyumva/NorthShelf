// Chemical formulas, molar masses, balancing equations, and limiting reagents.
export const ATOMIC_MASS: Record<string, number> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.18,
  Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.948, K: 39.098, Ca: 40.078,
  Ti: 47.867, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87,
  Sn: 118.71, I: 126.9, Ba: 137.33, Au: 196.97, Hg: 200.59, Pb: 207.2,
}

/** Element counts in a formula such as "Ca(OH)2" or "Al2(SO4)3". */
export function parseFormula(formula: string): Record<string, number> {
  let i = 0
  const s = formula.replace(/\s+/g, '')
  function group(): Record<string, number> {
    const out: Record<string, number> = {}
    const add = (el: string, n: number) => (out[el] = (out[el] ?? 0) + n)
    while (i < s.length && s[i] !== ')') {
      if (s[i] === '(') {
        i++
        const inner = group()
        if (s[i] !== ')') throw new Error('Missing )')
        i++
        const n = number()
        for (const [el, c] of Object.entries(inner)) add(el, c * n)
      } else {
        const m = /^[A-Z][a-z]?/.exec(s.slice(i))
        if (!m) throw new Error(`Unexpected "${s[i]}"`)
        i += m[0].length
        if (!(m[0] in ATOMIC_MASS)) throw new Error(`Unknown element ${m[0]}`)
        add(m[0], number())
      }
    }
    return out
  }
  function number(): number {
    const m = /^\d+/.exec(s.slice(i))
    if (!m) return 1
    i += m[0].length
    return Number(m[0])
  }
  const r = group()
  if (i !== s.length) throw new Error('Unbalanced brackets')
  if (Object.keys(r).length === 0) throw new Error('Empty formula')
  return r
}

export function molarMass(formula: string): number {
  return Object.entries(parseFormula(formula)).reduce((t, [el, n]) => t + ATOMIC_MASS[el] * n, 0)
}

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a))
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b

/**
 * Balance an equation by solving for the smallest positive whole-number coefficients such that every
 * element has the same count on both sides (null-space of the element matrix, with exact fractions).
 */
export function balance(reactants: string[], products: string[]): number[] | null {
  const species = [...reactants, ...products]
  const comps = species.map(parseFormula)
  const els = [...new Set(comps.flatMap((c) => Object.keys(c)))]
  const n = species.length
  // Matrix rows: elements; columns: species; products count negative.
  type Fr = [number, number] // numerator, denominator
  const norm = ([p, q]: Fr): Fr => {
    if (q < 0) {
      p = -p
      q = -q
    }
    const g = gcd(p, q) || 1
    return [p / g, q / g]
  }
  const sub = (a: Fr, b: Fr): Fr => norm([a[0] * b[1] - b[0] * a[1], a[1] * b[1]])
  const mul = (a: Fr, b: Fr): Fr => norm([a[0] * b[0], a[1] * b[1]])
  const div = (a: Fr, b: Fr): Fr => norm([a[0] * b[1], a[1] * b[0]])
  const M: Fr[][] = els.map((el) => comps.map((c, j) => [(c[el] ?? 0) * (j < reactants.length ? 1 : -1), 1] as Fr))
  // Reduced row echelon form
  const pivots: number[] = []
  let row = 0
  for (let col = 0; col < n && row < M.length; col++) {
    let p = row
    while (p < M.length && M[p][col][0] === 0) p++
    if (p === M.length) continue
    ;[M[row], M[p]] = [M[p], M[row]]
    const pv = M[row][col]
    M[row] = M[row].map((x) => div(x, pv))
    for (let r = 0; r < M.length; r++) {
      if (r !== row && M[r][col][0] !== 0) {
        const f = M[r][col]
        M[r] = M[r].map((x, c) => sub(x, mul(f, M[row][c])))
      }
    }
    pivots.push(col)
    row++
  }
  const free = Array.from({ length: n }, (_, c) => c).filter((c) => !pivots.includes(c))
  if (free.length !== 1) return null // none or many solutions: cannot balance uniquely
  const f = free[0]
  const sol: Fr[] = new Array(n).fill(null).map(() => [0, 1] as Fr)
  sol[f] = [1, 1]
  pivots.forEach((pc, r) => {
    sol[pc] = norm([-M[r][f][0], M[r][f][1]])
  })
  const L = sol.reduce((acc, [, q]) => lcm(acc, q), 1)
  const ints = sol.map(([p, q]) => (p * L) / q)
  if (ints.some((v) => v <= 0)) return null
  const g = ints.reduce((a, b) => gcd(a, b), 0)
  return ints.map((v) => v / g)
}

export interface ReagentInput {
  formula: string
  coeff: number
  grams: number
}

export interface LimitingResult {
  moles: number[]
  extent: number // moles of "reaction as written" that can occur
  limitingIndex: number
  leftoverMoles: number[]
  limitingFormula: string
}

export function limitingReagent(reactants: ReagentInput[]): LimitingResult {
  const moles = reactants.map((r) => r.grams / molarMass(r.formula))
  const ratios = moles.map((n, i) => n / reactants[i].coeff)
  const extent = Math.min(...ratios)
  const limitingIndex = ratios.indexOf(extent)
  return {
    moles,
    extent,
    limitingIndex,
    leftoverMoles: moles.map((n, i) => n - extent * reactants[i].coeff),
    limitingFormula: reactants[limitingIndex].formula,
  }
}

/** Theoretical yield (grams) of a product with coefficient `coeff`. */
export const theoreticalYield = (extent: number, coeff: number, formula: string) => extent * coeff * molarMass(formula)
export const percentYield = (actual: number, theoretical: number) => (100 * actual) / theoretical

export const EXAMPLES: { name: string; reactants: string[]; products: string[] }[] = [
  { name: 'Methane combustion', reactants: ['CH4', 'O2'], products: ['CO2', 'H2O'] },
  { name: 'Propane combustion', reactants: ['C3H8', 'O2'], products: ['CO2', 'H2O'] },
  { name: 'Making ammonia (Haber)', reactants: ['N2', 'H2'], products: ['NH3'] },
  { name: 'Rusting of iron', reactants: ['Fe', 'O2'], products: ['Fe2O3'] },
  { name: 'Neutralization', reactants: ['Ca(OH)2', 'HCl'], products: ['CaCl2', 'H2O'] },
  { name: 'Glucose combustion', reactants: ['C6H12O6', 'O2'], products: ['CO2', 'H2O'] },
  { name: 'Aluminum sulfate', reactants: ['Al', 'H2SO4'], products: ['Al2(SO4)3', 'H2'] },
]
