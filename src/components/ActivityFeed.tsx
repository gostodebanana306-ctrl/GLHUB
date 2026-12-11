'use client'
import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { Avatar, MemberName } from './Avatar'
import { useHub } from './HubProvider'
import { ProjectIcon } from './ui'
import type { Activity } from '@/lib/types'
import { relativeTime } from '@/lib/util'

/** Formatação leve: **negrito**, `código`, @menções e links. */
export function RichText({ text }: { text: string }) {
  const { member } = useHub()
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|@[a-z0-9-]+|https?:\/\/[^\s)]+)/g)
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
        if (p.startsWith('`') && p.endsWith('`')) return <code key={i} className="mono">{p.slice(1, -1)}</code>
        if (p.startsWith('@')) {
          const m = member(p.slice(1))
          return m ? <span key={i} className="mention">@{m.name.split(' ')[0]}</span> : <Fragment key={i}>{p}</Fragment>
        }
        if (/^https?:\/\//.test(p))
          return (
            <a key={i} href={p} target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>
              {p.replace(/^https?:\/\//, '').slice(0, 40)}
            </a>
          )
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

export function ActivityFeed({
  items,
  showProject = false,
  empty = 'Nenhuma atividade ainda.',
}: {
  items: Activity[]
  showProject?: boolean
  empty?: ReactNode
}) {
  const { projects, member } = useHub()
  if (!items.length) return <div className="empty small">{empty}</div>
  return (
    <div className="feed">
      {items.map((a) => {
        const proj = showProject ? projects.find((p) => p.slug === a.project) : undefined
        const isClaude = member(a.author)?.ai
        return (
          <div key={a.id} className="feed-item">
            <Avatar id={a.author} />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="feed-text">
                <MemberName id={a.author} />{' '}
                {a.type === 'comment' ? (
                  <span className="muted">comentou</span>
                ) : (
                  <RichText text={a.text} />
                )}
                {proj && (
                  <>
                    {' '}
                    <span className="faint">em</span>{' '}
                    <Link href={`/p/${proj.slug}?aba=conversa`} className="row" style={{ display: 'inline-flex', gap: 5, verticalAlign: 'middle' }}>
                      <ProjectIcon slug={proj.slug} icon={proj.icon} size={16} />
                      <strong>{proj.title}</strong>
                    </Link>
                  </>
                )}
              </div>
              {a.type === 'comment' && (
                <div className={`comment-bubble feed-text ${isClaude ? 'claude' : ''}`} style={{ whiteSpace: 'pre-wrap' }}>
                  <RichText text={a.text} />
                </div>
              )}
              <div className="feed-time" suppressHydrationWarning>
                {relativeTime(a.ts)}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
