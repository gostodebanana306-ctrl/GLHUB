'use client'
import { useState } from 'react'
import { Send } from 'lucide-react'
import { ActivityFeed } from '../ActivityFeed'
import { Avatar } from '../Avatar'
import { useHub } from '../HubProvider'
import { addComment } from '@/app/actions'
import type { Activity, Project } from '@/lib/types'

export function ConversationTab({ p, activity }: { p: Project; activity: Activity[] }) {
  const { canEdit, run, me, members } = useHub()
  const [text, setText] = useState('')
  const [filter, setFilter] = useState<'tudo' | 'conversa' | 'eventos'>('tudo')
  const [busy, setBusy] = useState(false)
  const items = activity.filter((a) => (filter === 'tudo' ? true : filter === 'conversa' ? a.type === 'comment' : a.type !== 'comment'))

  const send = async () => {
    if (!text.trim()) return
    setBusy(true)
    const r = await run(addComment(p.slug, text))
    setBusy(false)
    if (r.ok) setText('')
  }

  const mentionAt = text.match(/@([a-z0-9-]*)$/)
  const suggestions = mentionAt ? members.filter((m) => m.id.startsWith(mentionAt[1])) : []

  return (
    <div className="grid g-main gap-lg">
      <div className="col" style={{ gap: 18 }}>
        {canEdit && (
          <div className="card card-pad rel">
            <div className="row" style={{ gap: 12, alignItems: 'flex-start' }}>
              <Avatar id={me ?? undefined} size="lg" />
              <div className="grow col" style={{ gap: 10 }}>
                <textarea
                  className="textarea"
                  rows={3}
                  placeholder="Compartilhe uma ideia, pergunta ou atualização… use @ para mencionar"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send()
                  }}
                />
                {suggestions.length > 0 && (
                  <div className="row-wrap" style={{ gap: 6 }}>
                    {suggestions.map((m) => (
                      <button key={m.id} className="chip" style={{ paddingLeft: 3 }} onClick={() => setText(text.replace(/@([a-z0-9-]*)$/, `@${m.id} `))}>
                        <Avatar id={m.id} size="sm" /> {m.name}
                      </button>
                    ))}
                  </div>
                )}
                <div className="row between">
                  <span className="tiny faint">{me ? '⌘/Ctrl + Enter para enviar' : 'Escolha quem você é no topo da página'}</span>
                  <button className="btn btn-primary btn-sm" onClick={send} disabled={busy || !text.trim()}>
                    <Send /> Comentar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="card card-pad">
          <div className="row between" style={{ marginBottom: 8 }}>
            <h3 className="h3">Linha do tempo</h3>
            <div className="seg">
              {(['tudo', 'conversa', 'eventos'] as const).map((f) => (
                <button key={f} className={filter === f ? 'on' : ''} onClick={() => setFilter(f)}>
                  {f[0].toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <ActivityFeed items={items} empty="Nada por aqui ainda — comece a conversa!" />
        </div>
      </div>
      <aside className="col" style={{ gap: 18 }}>
        <div className="card card-pad">
          <h3 className="h3">Participantes</h3>
          <div className="col" style={{ gap: 10, marginTop: 12 }}>
            {[...new Set([...(p.owner ? [p.owner] : []), ...p.members])].map((id) => {
              const m = members.find((x) => x.id === id)
              const n = activity.filter((a) => a.author === id).length
              return (
                <div key={id} className="row" style={{ gap: 10 }}>
                  <Avatar id={id} />
                  <div className="grow">
                    <div className="small" style={{ fontWeight: 600 }}>
                      {m?.name ?? id} {id === p.owner && <span className="tiny faint">· responsável</span>}
                    </div>
                    <div className="tiny faint">{m?.role}</div>
                  </div>
                  <span className="tiny mono faint">{n}</span>
                </div>
              )
            })}
          </div>
        </div>
        <div className="card card-pad small muted">
          Dica: mencione <span className="mention">@claude</span> para deixar um pedido ao Claude. Na próxima vez que alguém rodar{' '}
          <code className="mono">/evoluir-projeto {p.slug}</code>, ele lê a conversa e responde aqui.
        </div>
      </aside>
    </div>
  )
}
