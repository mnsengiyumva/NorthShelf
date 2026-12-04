// Turing machines, and the diagonal argument behind undecidability.
export type Move = 'L' | 'R' | 'S'
export type TM = {
  name: string
  states: string[]
  start: string
  accept: string
  reject: string
  blank: string
  alphabet: string[]
  tapeAlphabet: string[]
  /** rules[`${state},${symbol}`] = [nextState, symbolToWrite, move]. A missing rule means "reject". */
  rules: Record<string, [string, string, Move]>
}

export type TmConfig = { state: string; tape: string[]; head: number }
export type TmResult = { configs: TmConfig[]; status: 'accept' | 'reject' | 'timeout'; steps: number }

export function tmRun(tm: TM, input: string, maxSteps = 5000): TmResult {
  let cfg: TmConfig = { state: tm.start, tape: input.length ? [...input] : [tm.blank], head: 0 }
  const configs: TmConfig[] = [cfg]
  for (let steps = 0; steps < maxSteps; steps++) {
    if (cfg.state === tm.accept) return { configs, status: 'accept', steps }
    if (cfg.state === tm.reject) return { configs, status: 'reject', steps }
    const sym = cfg.tape[cfg.head] ?? tm.blank
    const rule = tm.rules[`${cfg.state},${sym}`]
    if (!rule) return { configs: [...configs, { ...cfg, state: tm.reject }], status: 'reject', steps: steps + 1 }
    const [next, write, move] = rule
    const tape = [...cfg.tape]
    tape[cfg.head] = write
    let head = cfg.head + (move === 'R' ? 1 : move === 'L' ? -1 : 0)
    if (head < 0) {
      tape.unshift(tm.blank)
      head = 0
    }
    if (head >= tape.length) tape.push(tm.blank)
    cfg = { state: next, tape, head }
    configs.push(cfg)
  }
  return { configs, status: 'timeout', steps: maxSteps }
}

export const tapeText = (c: TmConfig) => c.tape.join('')

const rules = (list: [string, string, string, string, Move][]): TM['rules'] => Object.fromEntries(list.map(([s, r, n, w, m]) => [`${s},${r}`, [n, w, m] as [string, string, Move]]))

export const TM_EXAMPLES: Record<string, { tm: TM; describe: string; test: (w: string) => boolean; alphabet: string[]; sample: string }> = {
  anbncn: {
    alphabet: ['a', 'b', 'c'],
    sample: 'aabbcc',
    describe: 'Decides { aⁿbⁿcⁿ }: a language no pushdown automaton can recognise. Each round crosses off one a, one b and one c.',
    test: (w) => {
      const n = (c: string) => [...w].filter((x) => x === c).length
      return /^a*b*c*$/.test(w) && n('a') === n('b') && n('b') === n('c')
    },
    tm: {
      name: 'aⁿbⁿcⁿ',
      states: ['q0', 'q1', 'q2', 'q3', 'q4', 'acc', 'rej'],
      start: 'q0',
      accept: 'acc',
      reject: 'rej',
      blank: '_',
      alphabet: ['a', 'b', 'c'],
      tapeAlphabet: ['a', 'b', 'c', 'X', 'Y', 'Z', '_'],
      rules: rules([
        ['q0', 'a', 'q1', 'X', 'R'],
        ['q0', 'Y', 'q4', 'Y', 'R'],
        ['q0', '_', 'acc', '_', 'S'],
        ['q1', 'a', 'q1', 'a', 'R'],
        ['q1', 'Y', 'q1', 'Y', 'R'],
        ['q1', 'b', 'q2', 'Y', 'R'],
        ['q2', 'b', 'q2', 'b', 'R'],
        ['q2', 'Z', 'q2', 'Z', 'R'],
        ['q2', 'c', 'q3', 'Z', 'L'],
        ['q3', 'a', 'q3', 'a', 'L'],
        ['q3', 'b', 'q3', 'b', 'L'],
        ['q3', 'Y', 'q3', 'Y', 'L'],
        ['q3', 'Z', 'q3', 'Z', 'L'],
        ['q3', 'X', 'q0', 'X', 'R'],
        ['q4', 'Y', 'q4', 'Y', 'R'],
        ['q4', 'Z', 'q4', 'Z', 'R'],
        ['q4', '_', 'acc', '_', 'S'],
      ]),
    },
  },
  palindrome: {
    alphabet: ['a', 'b'],
    sample: 'abba',
    describe: 'Decides palindromes: erase the first symbol, run to the end, check that the last symbol matches, erase it, and repeat.',
    test: (w) => w === [...w].reverse().join(''),
    tm: {
      name: 'palindromes',
      states: ['q0', 'ra', 'rb', 'ca', 'cb', 'back', 'acc', 'rej'],
      start: 'q0',
      accept: 'acc',
      reject: 'rej',
      blank: '_',
      alphabet: ['a', 'b'],
      tapeAlphabet: ['a', 'b', '_'],
      rules: rules([
        ['q0', '_', 'acc', '_', 'S'],
        ['q0', 'a', 'ra', '_', 'R'],
        ['q0', 'b', 'rb', '_', 'R'],
        ['ra', 'a', 'ra', 'a', 'R'],
        ['ra', 'b', 'ra', 'b', 'R'],
        ['ra', '_', 'ca', '_', 'L'],
        ['rb', 'a', 'rb', 'a', 'R'],
        ['rb', 'b', 'rb', 'b', 'R'],
        ['rb', '_', 'cb', '_', 'L'],
        ['ca', 'a', 'back', '_', 'L'],
        ['ca', '_', 'acc', '_', 'S'],
        ['cb', 'b', 'back', '_', 'L'],
        ['cb', '_', 'acc', '_', 'S'],
        ['back', 'a', 'back', 'a', 'L'],
        ['back', 'b', 'back', 'b', 'L'],
        ['back', '_', 'q0', '_', 'R'],
      ]),
    },
  },
  increment: {
    alphabet: ['0', '1'],
    sample: '1011',
    describe: 'Adds 1 to a binary number (most significant bit first). Turing machines compute functions, too: read the answer off the tape.',
    test: () => true,
    tm: {
      name: 'binary increment',
      states: ['right', 'carry', 'acc', 'rej'],
      start: 'right',
      accept: 'acc',
      reject: 'rej',
      blank: '_',
      alphabet: ['0', '1'],
      tapeAlphabet: ['0', '1', '_'],
      rules: rules([
        ['right', '0', 'right', '0', 'R'],
        ['right', '1', 'right', '1', 'R'],
        ['right', '_', 'carry', '_', 'L'],
        ['carry', '1', 'carry', '0', 'L'],
        ['carry', '0', 'acc', '1', 'S'],
        ['carry', '_', 'acc', '1', 'S'],
      ]),
    },
  },
  loop: {
    alphabet: ['a'],
    sample: 'a',
    describe: 'Accepts ε, but on any a it runs forever: it recognises { ε } without deciding it. (Try the Run button: it stops at the step limit.)',
    test: (w) => w === '',
    tm: {
      name: 'a machine that loops',
      states: ['q0', 'acc', 'rej'],
      start: 'q0',
      accept: 'acc',
      reject: 'rej',
      blank: '_',
      alphabet: ['a'],
      tapeAlphabet: ['a', '_'],
      rules: rules([
        ['q0', '_', 'acc', '_', 'S'],
        ['q0', 'a', 'q0', 'a', 'S'],
      ]),
    },
  },
}

// ----------------------------------------------------------------------------- diagonalization

/** Given a table where row i says which inputs program i accepts, flip the diagonal. The result differs from every row. */
export const diagonal = (table: boolean[][]): boolean[] => table.map((row, i) => !row[i])
