// Componentes puros (sem estado) — usáveis em Server e Client Components.
import type { CSSProperties } from 'react'
import type { Health } from '@/lib/derive'
import { iconColors, iconDataUri, resolveIcon } from '@/lib/icon'
import type { IconSpec, Priority, ProjectStatus } from '@/lib/types'
import { dueLabel, PRIORITY_META, STATUS_META } from '@/lib/util'

export function ProjectIcon({
  slug,
  icon,
  size = 44,
  halo = false,
  className = '',
}: {
  slug: string
  icon?: IconSpec
  size?: number
  halo?: boolean
  className?: string
}) {
  const { hue } = resolveIcon(slug, icon)
  const style = { width: size, height: size, '--halo': iconColors(hue).a } as CSSProperties
  return (
    <span className={`picon ${halo ? 'halo' : ''} ${className}`} style={style} aria-hidden>
      {/* Cada ícone é um SVG isolado em <img>: sem colisão de ids de gradiente entre instâncias. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={iconDataUri(slug, icon)} width={size} height={size} alt="" draggable={false} />
    </span>
  )
}

export function projectAccent(slug: string, icon?: IconSpec) {
  return iconColors(resolveIcon(slug, icon).hue)
}

export function ProgressRing({
  value,
  size = 56,
  stroke = 5,
  color,
  label = true,
  fontSize,
}: {
  value: number
  size?: number
  stroke?: number
  color?: string
  label?: boolean
  fontSize?: number
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const id = `rg-${size}-${color ?? 'g'}`.replace(/[^a-z0-9-]/gi, '')
  return (
    <span className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={color ?? '#a594ff'} />
            <stop offset="1" stopColor={color ?? '#3ee0cf'} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--panel-2)" strokeWidth={stroke} />
        <circle
          className="ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * Math.max(0, Math.min(100, value))) / 100}
        />
      </svg>
      {label && (
        <span className="ring-label" style={{ fontSize: fontSize ?? Math.max(11, size * 0.24) }}>
          {value}
          <span style={{ fontSize: '0.6em', opacity: 0.6, marginLeft: 1 }}>%</span>
        </span>
      )}
    </span>
  )
}

export function Bar({ value, color, height = 6 }: { value: number; color?: string; height?: number }) {
  return (
    <div className="bar" style={{ height }}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  )
}

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const m = STATUS_META[status]
  return (
    <span className="chip" style={{ color: m.color }} title={m.hint}>
      <span className="dot" />
      <span style={{ color: 'var(--text-2)' }}>{m.label}</span>
    </span>
  )
}

export function PriorityBadge({ priority, full = false }: { priority: Priority; full?: boolean }) {
  const m = PRIORITY_META[priority]
  return (
    <span
      className="prio"
      title={`Prioridade ${m.label}`}
      style={{ color: m.color, background: `color-mix(in srgb, ${m.color} 14%, transparent)` }}
    >
      {priority}
      {full && <span style={{ fontFamily: 'var(--font-sans)', marginLeft: 6, fontWeight: 600 }}>{m.label}</span>}
    </span>
  )
}

export function DueLabel({ due, prefix = '' }: { due?: string; prefix?: string }) {
  const d = dueLabel(due)
  return (
    <span className={`tiny tone-${d.tone}`} style={{ fontWeight: 550 }} suppressHydrationWarning>
      {prefix}
      {d.text}
    </span>
  )
}

const HEALTH_COLOR: Record<Health, string> = {
  otimo: 'var(--good)',
  atencao: 'var(--warn)',
  risco: 'var(--bad)',
  neutro: 'var(--faint)',
}

export function HealthChip({ level, label, reasons }: { level: Health; label: string; reasons?: string[] }) {
  if (level === 'neutro') return null
  return (
    <span className="chip" style={{ color: HEALTH_COLOR[level] }} title={reasons?.join(' · ')}>
      <span className="dot" />
      <span style={{ color: 'var(--text-2)' }}>{label}</span>
    </span>
  )
}

export function ClaudeMark({ size = 16, className = '' }: { size?: number; className?: string }) {
  // Faísca estilizada que representa o Claude como membro do time.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12 1.5c.5 4.6 2.2 7.6 4.6 9.2 1.6 1 3.7 1.4 5.9 1.3-2.2-.1-4.3.3-5.9 1.3-2.4 1.6-4.1 4.6-4.6 9.2-.5-4.6-2.2-7.6-4.6-9.2-1.6-1-3.7-1.4-5.9-1.3 2.2.1 4.3-.3 5.9-1.3C9.8 9.1 11.5 6.1 12 1.5Z" />
    </svg>
  )
}
