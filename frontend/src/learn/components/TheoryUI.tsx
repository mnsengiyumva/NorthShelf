import { btnSecondary } from '../../ui'

/** The input tape: consumed symbols are dimmed, the next symbol is highlighted. */
export function InputTape({ text, pos, label = 'Input' }: { text: string; pos: number; label?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label={`${label}: ${text || 'empty string'}, ${pos} symbols read`}>
      <span className="text-sm text-soft">{label}:</span>
      <span className="inline-flex gap-0.5 font-mono text-lg">
        {text.length === 0 && <span className="rounded border border-dashed border-line-strong px-2 py-0.5 text-muted">ε (empty)</span>}
        {[...text].map((c, i) => (
          <span key={i} className={`min-w-[1.6rem] rounded border px-1.5 py-0.5 text-center ${i < pos ? 'border-line bg-paper text-muted' : i === pos ? 'border-brand bg-brand-soft font-bold text-ink' : 'border-line-strong bg-surface text-ink'}`}>{c}</span>
        ))}
      </span>
    </div>
  )
}

export function Verdict({ ok, yes = 'Accepted', no = 'Rejected' }: { ok: boolean; yes?: string; no?: string }) {
  return <span role="status" className={`inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${ok ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`}>{ok ? `✓ ${yes}` : `✗ ${no}`}</span>
}

export function Chips<T extends string>({ options, value, onChange, label }: { options: { key: T; label: string }[]; value: T; onChange: (k: T) => void; label: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={o.key === value} className={`${btnSecondary} ${o.key === value ? '!border-brand !bg-brand-soft' : ''}`} onClick={() => onChange(o.key)}>{o.label}</button>
      ))}
    </div>
  )
}

export function TextField({ value, onChange, label, placeholder, error, mono = true, width = 'w-64' }: { value: string; onChange: (v: string) => void; label: string; placeholder?: string; error?: string | null; mono?: boolean; width?: string }) {
  return (
    <label className="block text-sm text-soft">
      {label}
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-invalid={!!error}
        className={`mt-1 block ${width} rounded-md border border-line-strong bg-surface px-3 py-2 text-ink ${mono ? 'font-mono' : ''} focus:border-brand focus:outline-none`}
      />
      {error && <span role="alert" className="mt-1 block text-xs text-warn">{error}</span>}
    </label>
  )
}

/** Shows which language class a machine belongs to, as a nested hierarchy. */
export const symbolsHelp = 'Use the keyboard: the empty string is just an empty box.'
