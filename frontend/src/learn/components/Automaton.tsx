import { useId, useMemo } from 'react'

export type AutomatonEdge = { from: string; to: string; label: string; hot?: boolean }

type Pt = { x: number; y: number }

function EdgeText({ x, y, text }: { x: number; y: number; text: string }) {
  const lines = text.split('\n')
  const top = y - ((lines.length - 1) * 14) / 2
  return (
    <text textAnchor="middle" fontSize="12" className="fill-ink stroke-surface" strokeWidth="3" paintOrder="stroke">
      {lines.map((l, i) => (
        <tspan key={i} x={x} y={top + i * 14}>{l}</tspan>
      ))}
    </text>
  )
}

/** Draws a finite-state diagram: circles for states, double circle for accepting, arrows (merged per pair) for transitions. */
export default function Automaton({
  states,
  start,
  accept,
  edges,
  active = [],
  width = 640,
  height,
  label,
  names,
  layout = 'auto',
}: {
  states: string[]
  start: string
  accept: string[]
  edges: AutomatonEdge[]
  active?: string[]
  width?: number
  height?: number
  label: string
  /** optional display names (defaults to the state id) */
  names?: Record<string, string>
  layout?: 'auto' | 'grid'
}) {
  const uid = useId().replace(/:/g, '')
  const n = states.length
  const grid = layout === 'grid' && n > 4
  const cols = Math.min(n, 7)
  const rows = Math.ceil(n / cols)
  const circle = n > 5 && !grid
  const H = height ?? (grid ? rows * 100 + 50 : circle ? Math.min(460, 190 + n * 20) : 210)
  const nm = (s: string) => names?.[s] ?? s
  const R = (s: string) => Math.max(19, nm(s).length * 3.7 + 9)

  const pos = useMemo(() => {
    const out: Record<string, Pt> = {}
    if (grid) {
      states.forEach((st, i) => {
        const c = i % cols
        const r = Math.floor(i / cols)
        out[st] = { x: 60 + ((width - 120) * c) / Math.max(1, cols - 1), y: 70 + r * 100 }
      })
    } else if (circle) {
      const rad = Math.min(width * 0.36, H * 0.36)
      states.forEach((s, i) => {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / n
        out[s] = { x: width / 2 + rad * 1.25 * Math.cos(a), y: H / 2 + rad * Math.sin(a) }
      })
    } else {
      const margin = 70
      states.forEach((s, i) => {
        out[s] = { x: n === 1 ? width / 2 : margin + ((width - 2 * margin) * i) / (n - 1), y: H / 2 }
      })
    }
    return out
  }, [states, n, circle, grid, cols, width, H])

  const centre = { x: width / 2, y: H / 2 }

  const merged = useMemo(() => {
    const m = new Map<string, { from: string; to: string; labels: string[]; hot: boolean }>()
    for (const e of edges) {
      const k = `${e.from}\u0000${e.to}`
      const cur = m.get(k) ?? { from: e.from, to: e.to, labels: [], hot: false }
      if (!cur.labels.includes(e.label)) cur.labels.push(e.label)
      cur.hot = cur.hot || !!e.hot
      m.set(k, cur)
    }
    return [...m.values()]
  }, [edges])

  const has = (a: string, b: string) => merged.some((e) => e.from === a && e.to === b)
  const unit = (dx: number, dy: number) => {
    const l = Math.hypot(dx, dy) || 1
    return { x: dx / l, y: dy / l }
  }
  const segDist = (p: Pt, a: Pt, b: Pt) => {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)))
    return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
  }

  const drawn = merged.map((e, i) => {
    const long = e.labels.some((l) => l.length > 7)
    const text = [...e.labels].sort().join(long ? '\n' : ', ')
    const color = e.hot ? 'stroke-brand' : 'stroke-soft'
    const a = pos[e.from]
    const b = pos[e.to]
    if (!a || !b) return null
    if (e.from === e.to) {
      const out = circle ? unit(a.x - centre.x, a.y - centre.y) : { x: 0, y: -1 }
      const r = R(e.from)
      const nx = -out.y
      const ny = out.x
      const p1 = { x: a.x + out.x * r * 0.75 + nx * r * 0.62, y: a.y + out.y * r * 0.75 + ny * r * 0.62 }
      const p2 = { x: a.x + out.x * r * 0.75 - nx * r * 0.62, y: a.y + out.y * r * 0.75 - ny * r * 0.62 }
      const c1 = { x: a.x + out.x * (r + 38) + nx * 30, y: a.y + out.y * (r + 38) + ny * 30 }
      const c2 = { x: a.x + out.x * (r + 38) - nx * 30, y: a.y + out.y * (r + 38) - ny * 30 }
      return (
        <g key={i}>
          <path d={`M${p1.x} ${p1.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`} fill="none" strokeWidth={e.hot ? 2.4 : 1.5} className={color} markerEnd={`url(#${uid}${e.hot ? 'h' : 'n'})`} />
          <EdgeText x={a.x + out.x * (r + 40)} y={a.y + out.y * (r + 40) + 4} text={text} />
        </g>
      )
    }
    const d = { x: b.x - a.x, y: b.y - a.y }
    const len = Math.hypot(d.x, d.y)
    const u = unit(d.x, d.y)
    const normal = { x: -u.y, y: u.x }
    let bend = 0
    if (has(e.to, e.from)) bend = 0.2
    else if (states.some((s) => s !== e.from && s !== e.to && segDist(pos[s], a, b) < R(s) + 6)) bend = 0.42
    const off = Math.max(bend * len, bend ? 26 : 0)
    const ctrl = { x: (a.x + b.x) / 2 + normal.x * off, y: (a.y + b.y) / 2 + normal.y * off }
    const ds = unit(ctrl.x - a.x, ctrl.y - a.y)
    const de = unit(b.x - ctrl.x, b.y - ctrl.y)
    const s = { x: a.x + ds.x * R(e.from), y: a.y + ds.y * R(e.from) }
    const t = { x: b.x - de.x * (R(e.to) + 2), y: b.y - de.y * (R(e.to) + 2) }
    const mid = { x: 0.25 * a.x + 0.5 * ctrl.x + 0.25 * b.x, y: 0.25 * a.y + 0.5 * ctrl.y + 0.25 * b.y }
    const side = bend ? 1 : 0
    const lx = mid.x + normal.x * (side ? 18 : 0) + (side ? 0 : normal.x * 11)
    const ly = mid.y + normal.y * (side ? 18 : 0) + (side ? 0 : normal.y * 11)
    return (
      <g key={i}>
        <path d={`M${s.x} ${s.y} Q${ctrl.x} ${ctrl.y} ${t.x} ${t.y}`} fill="none" strokeWidth={e.hot ? 2.4 : 1.5} className={color} markerEnd={`url(#${uid}${e.hot ? 'h' : 'n'})`} />
        <EdgeText x={lx} y={ly + 4} text={text} />
      </g>
    )
  })

  const sp = pos[start]
  const sdir = circle ? unit(sp.x - centre.x, sp.y - centre.y) : grid ? { x: 0, y: -1 } : { x: -1, y: 0 }

  return (
    <svg viewBox={`-30 -36 ${width + 60} ${H + 72}`} className="w-full" role="img" aria-label={label}>
      <defs>
        {[['n', 'fill-soft'], ['h', 'fill-brand']].map(([k, c]) => (
          <marker key={k} id={`${uid}${k}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" className={c} />
          </marker>
        ))}
      </defs>
      {drawn}
      <line x1={sp.x + sdir.x * (R(start) + 34)} y1={sp.y + sdir.y * (R(start) + 34)} x2={sp.x + sdir.x * (R(start) + 3)} y2={sp.y + sdir.y * (R(start) + 3)} strokeWidth="1.8" className="stroke-soft" markerEnd={`url(#${uid}n)`} />
      {states.map((s) => {
        const p = pos[s]
        const on = active.includes(s)
        return (
          <g key={s}>
            <circle cx={p.x} cy={p.y} r={R(s)} strokeWidth={on ? 3 : 1.6} className={on ? 'fill-brand-soft stroke-brand' : 'fill-surface stroke-line-strong'} />
            {accept.includes(s) && <circle cx={p.x} cy={p.y} r={R(s) - 4.5} fill="none" strokeWidth={on ? 2 : 1.3} className={on ? 'stroke-brand' : 'stroke-line-strong'} />}
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={nm(s).length > 6 ? 11 : 13} fontWeight={on ? 700 : 500} className="fill-ink">{nm(s)}</text>
          </g>
        )
      })}
    </svg>
  )
}

export const dfaEdges = (d: { states: string[]; alphabet: string[]; delta: Record<string, Record<string, string>> }, hot?: { from: string; to: string }): AutomatonEdge[] =>
  d.states.flatMap((s) => d.alphabet.map((c) => ({ from: s, to: d.delta[s][c], label: c, hot: !!hot && hot.from === s && hot.to === d.delta[s][c] })))

export const nfaEdges = (n: { delta: Record<string, Record<string, string[]>> }): AutomatonEdge[] =>
  Object.entries(n.delta).flatMap(([s, row]) => Object.entries(row).flatMap(([c, ts]) => ts.map((t) => ({ from: s, to: t, label: c }))))
