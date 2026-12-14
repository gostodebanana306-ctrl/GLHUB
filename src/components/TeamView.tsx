'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Pencil, Plus, Trash2, UserPlus } from 'lucide-react'
import { Avatar, memberColor } from './Avatar'
import { useHub } from './HubProvider'
import { Modal } from './Modal'
import { DueLabel, ProjectIcon } from './ui'
import { saveHubInfo, saveMembers } from '@/app/actions'
import type { IconSpec, Member, TaskStatus } from '@/lib/types'
import { TASK_META } from '@/lib/util'
import { githubRepoUrl } from '@/lib/mode'

export interface MemberLoad {
  id: string
  open: { id: string; title: string; status: TaskStatus; due?: string; project: { slug: string; title: string; icon: IconSpec } }[]
  done: number
  leads: { slug: string; title: string; icon: IconSpec }[]
  member: number
}

export function TeamView({ hubName, tagline, loads }: { hubName: string; tagline: string; loads: MemberLoad[] }) {
  const { members, canEdit, me } = useHub()
  const [editing, setEditing] = useState(false)
  const max = Math.max(1, ...loads.map((l) => l.open.length))
  return (
    <div className="col" style={{ gap: 24 }}>
      <header className="reveal row between" style={{ alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div className="eyebrow">Quem faz acontecer</div>
          <h1 className="display h1" style={{ marginTop: 8 }}>
            A equipe <span className="italic-serif grad-text">{hubName}.</span>
          </h1>
          <p className="lead" style={{ marginTop: 10 }}>
            {tagline}. Humanos e IA trabalhando lado a lado.
          </p>
        </div>
        {canEdit && (
          <button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>
            <UserPlus /> Gerenciar equipe
          </button>
        )}
      </header>

      {!members.some((m) => !m.ai) && <InviteCard />}

      <div className="grid stagger" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {members.map((m) => {
          const l = loads.find((x) => x.id === m.id)
          const color = memberColor(m, m.id)
          return (
            <div key={m.id} className={`card card-pad col ${m.ai ? 'claude-panel' : ''}`} style={{ gap: 16 }}>
              <div className="row" style={{ gap: 14 }}>
                <Avatar id={m.id} size="xl" />
                <div className="grow">
                  <div style={{ fontSize: 18, fontWeight: 650, letterSpacing: '-0.02em' }}>
                    {m.name} {m.id === me && <span className="chip" style={{ height: 20, fontSize: 11 }}>você</span>}
                  </div>
                  <div className="small muted">{m.role ?? (m.ai ? 'IA colaboradora' : 'Membro')}</div>
                  <div className="mono tiny faint">@{m.id}</div>
                </div>
              </div>
              <div className="grid g3" style={{ gap: 8 }}>
                {[
                  ['abertas', l?.open.length ?? 0],
                  ['feitas', l?.done ?? 0],
                  ['projetos', l?.member ?? 0],
                ].map(([k, v]) => (
                  <div key={k as string} style={{ background: 'var(--panel-2)', borderRadius: 12, padding: '10px 12px' }}>
                    <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.03em' }}>{v}</div>
                    <div className="tiny faint">{k}</div>
                  </div>
                ))}
              </div>
              <div>
                <div className="row between tiny faint" style={{ marginBottom: 6 }}>
                  <span>Carga atual</span>
                </div>
                <div className="bar" style={{ height: 5 }}>
                  <span style={{ width: `${((l?.open.length ?? 0) / max) * 100}%`, background: color }} />
                </div>
              </div>
              {!!l?.leads.length && (
                <div className="row-wrap" style={{ gap: 6 }}>
                  <span className="tiny faint">Lidera:</span>
                  {l.leads.map((p) => (
                    <Link key={p.slug} href={`/p/${p.slug}`} className="chip" style={{ paddingLeft: 4 }}>
                      <ProjectIcon slug={p.slug} icon={p.icon} size={16} /> {p.title}
                    </Link>
                  ))}
                </div>
              )}
              <div className="col" style={{ gap: 2 }}>
                <div className="eyebrow" style={{ fontSize: 10.5 }}>
                  Na mesa
                </div>
                {l?.open.slice(0, 5).map((t) => (
                  <Link key={t.id} href={`/p/${t.project.slug}?aba=execucao`} className="task" style={{ padding: '6px 4px' }}>
                    <ProjectIcon slug={t.project.slug} icon={t.project.icon} size={18} />
                    <span className="small grow truncate">{t.title}</span>
                    {t.due && <DueLabel due={t.due} />}
                    <span className="tiny" style={{ color: TASK_META[t.status].color }}>
                      {TASK_META[t.status].label}
                    </span>
                  </Link>
                ))}
                {!l?.open.length && <span className="tiny faint">Nada pendente 🎉</span>}
              </div>
            </div>
          )
        })}
      </div>
      {editing && <TeamEditor hubName={hubName} tagline={tagline} onClose={() => setEditing(false)} />}
    </div>
  )
}

function TeamEditor({ hubName, tagline, onClose }: { hubName: string; tagline: string; onClose: () => void }) {
  const { members, run } = useHub()
  const [list, setList] = useState<Member[]>(structuredClone(members))
  const [name, setName] = useState(hubName)
  const [tag, setTag] = useState(tagline)
  const upd = (i: number, patch: Partial<Member>) => setList(list.map((m, j) => (j === i ? { ...m, ...patch } : m)))
  const save = async () => {
    const a = await run(saveMembers(list))
    if (!a.ok) return
    const b = await run(saveHubInfo(name, tag), 'Equipe salva')
    if (b.ok) onClose()
  }
  return (
    <Modal
      wide
      title={
        <span className="row" style={{ gap: 8 }}>
          <Pencil size={16} /> Equipe e hub
        </span>
      }
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={save}>
            Salvar
          </button>
        </>
      }
    >
      <div className="col" style={{ gap: 18 }}>
        <div className="grid g2">
          <div className="field">
            <label className="label">Nome do hub</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Descrição</label>
            <input className="input" value={tag} onChange={(e) => setTag(e.target.value)} />
          </div>
        </div>
        <div className="col" style={{ gap: 8 }}>
          <label className="label">Membros</label>
          {list.map((m, i) => (
            <div key={i} className="row" style={{ gap: 8 }}>
              <input type="color" value={m.color ?? '#8b7cff'} onChange={(e) => upd(i, { color: e.target.value })} style={{ width: 36, height: 36, border: 0, background: 'none' }} />
              <input className="input" placeholder="Nome" value={m.name} onChange={(e) => upd(i, { name: e.target.value })} disabled={m.ai} />
              <input className="input" placeholder="Papel (ex.: Design)" value={m.role ?? ''} onChange={(e) => upd(i, { role: e.target.value })} />
              <input className="input" placeholder="Emoji" style={{ width: 80 }} value={m.emoji ?? ''} maxLength={4} onChange={(e) => upd(i, { emoji: e.target.value || undefined })} disabled={m.ai} />
              <span className="mono tiny faint" style={{ width: 90 }} title="id (não muda depois de criado)">
                @{m.id || '…'}
              </span>
              <button
                className="btn btn-ghost icon-btn"
                disabled={m.ai}
                title={m.ai ? 'O Claude faz parte de todo hub' : 'Remover'}
                onClick={() => setList(list.filter((_, j) => j !== i))}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
          <button className="btn btn-sm" style={{ width: 'fit-content' }} onClick={() => setList([...list, { id: '', name: '' }])}>
            <Plus /> Adicionar membro
          </button>
          <div className="tiny faint">O id de cada pessoa é gerado do nome e é usado nos arquivos (owner, members, assignee).</div>
        </div>
      </div>
    </Modal>
  )
}

/** Quando só o Claude está no hub: como trazer o grupo para dentro. */
function InviteCard() {
  const repo = githubRepoUrl() || 'https://github.com/gostodebanana306-ctrl/GLHUB'
  return (
    <section className="card onboarding">
      <div className="eyebrow">Traga o grupo</div>
      <h2 className="h3" style={{ marginTop: 6, fontSize: 18 }}>
        Ainda não há pessoas na equipe
      </h2>
      <ol className="onboarding-steps">
        <li>
          <span className="onboarding-num">1</span>
          <div className="col" style={{ gap: 6 }}>
            <strong>Dê acesso no GitHub</strong>
            <span className="small muted">Em Settings → Collaborators do repositório, adicione o usuário do GitHub de cada pessoa.</span>
          </div>
        </li>
        <li>
          <span className="onboarding-num">2</span>
          <div className="col" style={{ gap: 6 }}>
            <strong>Cada um usa o próprio Claude</strong>
            <span className="small muted">No Claude Code, abrindo este repositório. Na primeira vez, o Claude pergunta o nome e cadastra a pessoa aqui.</span>
          </div>
        </li>
        <li>
          <span className="onboarding-num">3</span>
          <div className="col" style={{ gap: 6 }}>
            <strong>Mande o guia</strong>
            <span className="small muted">O passo a passo completo está em docs/COLABORAR.md.</span>
            <a className="small grad-text" style={{ fontWeight: 600, width: 'fit-content' }} href={`${repo}/blob/main/docs/COLABORAR.md`} target="_blank" rel="noreferrer">
              Abrir o guia →
            </a>
          </div>
        </li>
      </ol>
    </section>
  )
}
