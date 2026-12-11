'use client'
// Campos de edição inline reutilizáveis.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { Avatar } from './Avatar'
import { useHub } from './HubProvider'

export function InlineText({
  value,
  onSave,
  placeholder = 'Clique para editar',
  className = '',
  style,
  multiline = false,
  disabled = false,
}: {
  value: string
  onSave: (v: string) => unknown
  placeholder?: string
  className?: string
  style?: CSSProperties
  multiline?: boolean
  disabled?: boolean
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const commit = () => {
    setEditing(false)
    if (draft.trim() !== value.trim()) onSave(draft.trim())
  }
  if (disabled) return <span className={className} style={style}>{value || <span className="faint">{placeholder}</span>}</span>
  if (!editing)
    return (
      <span className={`editable ${className}`} style={style} onClick={() => setEditing(true)} title="Clique para editar">
        {value || <span className="faint">{placeholder}</span>}
      </span>
    )
  const common = {
    autoFocus: true,
    value: draft,
    className: `input-bare ${className}`,
    style: { ...style, background: 'var(--panel-2)', borderRadius: 8, padding: '2px 6px', margin: '-2px -6px' },
    onChange: (e: { target: { value: string } }) => setDraft(e.target.value),
    onBlur: commit,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDraft(value)
        setEditing(false)
      }
      if (e.key === 'Enter' && (!multiline || e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        commit()
      }
    },
  }
  return multiline ? <textarea rows={3} {...common} /> : <input {...common} />
}

export function useClickOutside<T extends HTMLElement>(open: boolean, close: () => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close()
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open, close])
  return ref
}

export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  trigger,
  disabled,
  align = 'left',
}: {
  value: T | undefined
  options: { value: T; label: ReactNode; hint?: string }[]
  onChange: (v: T) => void
  trigger: ReactNode
  disabled?: boolean
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const ref = useClickOutside<HTMLDivElement>(open, () => setOpen(false))
  return (
    <div className="rel" ref={ref} style={{ display: 'inline-block' }}>
      <button type="button" onClick={() => !disabled && setOpen((v) => !v)} style={{ background: 'none', border: 0, padding: 0, cursor: disabled ? 'default' : 'pointer' }}>
        {trigger}
      </button>
      {open && (
        <div className="menu" style={{ top: 'calc(100% + 6px)', [align]: 0 }}>
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              className={`menu-item ${o.value === value ? 'on' : ''}`}
              onClick={() => {
                setOpen(false)
                if (o.value !== value) onChange(o.value)
              }}
            >
              <span className="grow">
                {o.label}
                {o.hint && <div className="tiny faint">{o.hint}</div>}
              </span>
              {o.value === value && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function MemberPicker({
  value,
  onChange,
  disabled,
  size = 'sm',
}: {
  value?: string
  onChange: (id: string) => void
  disabled?: boolean
  size?: 'sm' | ''
}) {
  const { members } = useHub()
  return (
    <Dropdown
      value={value ?? ''}
      disabled={disabled}
      align="right"
      onChange={onChange}
      options={[
        { value: '', label: <span className="faint">Sem responsável</span> },
        ...members.map((m) => ({
          value: m.id,
          label: (
            <span className="row" style={{ gap: 8 }}>
              <Avatar id={m.id} size="sm" /> {m.name}
            </span>
          ),
        })),
      ]}
      trigger={
        value ? (
          <Avatar id={value} size={size} />
        ) : (
          <span className={`avatar ${size}`} style={{ background: 'none', boxShadow: 'none', border: '1.5px dashed var(--border-strong)', color: 'var(--faint)' } as CSSProperties}>
            +
          </span>
        )
      }
    />
  )
}

export function ChipsInput({ value, onChange, placeholder = 'Adicionar…' }: { value: string[]; onChange: (v: string[]) => void; placeholder?: string }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const t = draft.trim().replace(/^#/, '').toLowerCase()
    if (t && !value.includes(t)) onChange([...value, t])
    setDraft('')
  }
  return (
    <div className="input row-wrap" style={{ gap: 6, padding: 6 }}>
      {value.map((t) => (
        <button key={t} type="button" className="chip chip-tag" onClick={() => onChange(value.filter((x) => x !== t))} title="Remover">
          {t} ×
        </button>
      ))}
      <input
        className="input-bare"
        style={{ flex: 1, minWidth: 80, padding: '2px 4px' }}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={add}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            add()
          }
          if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1))
        }}
      />
    </div>
  )
}
