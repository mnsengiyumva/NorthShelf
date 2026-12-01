import { useId } from 'react'

/** A labelled range input that shows its current value. */
export default function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v: number) => String(v),
  width = 'w-52',
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
  format?: (v: number) => string
  width?: string
}) {
  const id = useId()
  return (
    <label htmlFor={id} className="text-sm text-soft">
      {label} = <strong className="tabular-nums text-ink">{format(value)}</strong>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`mt-1 block ${width} accent-[var(--brand)]`}
      />
    </label>
  )
}
