'use client'
import type { CSSProperties } from 'react'
import { useHub } from './HubProvider'
import { ClaudeMark } from './ui'
import { hashString, initials } from '@/lib/util'
import type { Member } from '@/lib/types'

export function memberColor(m?: Member, id?: string) {
  if (m?.color) return m.color
  const h = hashString(id ?? m?.id ?? '?') % 360
  return `hsl(${h} 65% 55%)`
}

export function Avatar({ id, size = '', title }: { id?: string; size?: '' | 'sm' | 'lg' | 'xl'; title?: string }) {
  const { member } = useHub()
  const m = member(id)
  const name = m?.name ?? id ?? '?'
  const style = { '--c': memberColor(m, id) } as CSSProperties
  return (
    <span className={`avatar ${size}`} style={style} title={title ?? name}>
      {m?.ai ? <ClaudeMark className="claude-spark" /> : m?.emoji ? <span>{m.emoji}</span> : initials(name)}
    </span>
  )
}

export function AvatarStack({ ids, max = 4, size = '' }: { ids: string[]; max?: number; size?: '' | 'sm' | 'lg' }) {
  const shown = ids.slice(0, max)
  return (
    <span className="avatar-stack">
      {shown.map((id) => (
        <Avatar key={id} id={id} size={size} />
      ))}
      {ids.length > max && (
        <span className={`avatar ${size}`} style={{ '--c': '#3a3a4a' } as CSSProperties}>
          +{ids.length - max}
        </span>
      )}
    </span>
  )
}

export function MemberName({ id }: { id?: string }) {
  const { member } = useHub()
  const m = member(id)
  if (!id) return <span className="faint">ninguém</span>
  return <span style={{ fontWeight: 600, color: m?.ai ? 'var(--claude)' : 'var(--text)' }}>{m?.name ?? id}</span>
}
