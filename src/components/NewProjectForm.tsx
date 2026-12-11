'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useHub } from './HubProvider'
import { ChipsInput } from './fields'
import { PriorityBadge, ProjectIcon, StatusBadge } from './ui'
import { createProjectAction } from '@/app/actions'
import { PRIORITIES, type Pillar, type Priority, type ProjectStatus } from '@/lib/types'
import { PRIORITY_META, slugify, STATUS_META } from '@/lib/util'

const STARTS: ProjectStatus[] = ['ideia', 'planejamento', 'execucao']

export function NewProjectForm({ pillars }: { pillars: Pillar[] }) {
  const { run, canEdit } = useHub()
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [tagline, setTagline] = useState('')
  const [emoji, setEmoji] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('ideia')
  const [priority, setPriority] = useState<Priority>('P2')
  const [pillar, setPillar] = useState('')
  const [due, setDue] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const slug = slugify(title) || 'sua-ideia'

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const draftBody = body.trim()
      ? `## Visão\n\n${body.trim()}\n\n## Problema\n\nQue dor ou oportunidade isto resolve? Para quem?\n\n## Sucesso significa…\n\n- \n`
      : ''
    const r = await run(
      createProjectAction({ title, tagline, status, priority, pillar, due, tags, emoji: emoji || undefined, body: draftBody }),
      'Projeto criado ✨',
    )
    setBusy(false)
    if (r.ok && r.data) router.push(`/p/${r.data}`)
  }

  if (!canEdit) return <div className="card empty">A edição está bloqueada. Desbloqueie em /entrar.</div>

  return (
    <form onSubmit={submit} className="grid g-main gap-lg reveal" style={{ gridTemplateColumns: 'minmax(0,1fr) 380px' }}>
      <div className="col" style={{ gap: 22 }}>
        <header>
          <div className="eyebrow">
            <Sparkles size={13} /> Nova criação
          </div>
          <h1 className="display h1" style={{ marginTop: 8 }}>
            Toda ideia merece <span className="italic-serif grad-text">uma página.</span>
          </h1>
        </header>
        <div className="card card-pad col" style={{ gap: 18 }}>
          <div className="field">
            <label className="label">Nome</label>
            <input className="input" style={{ fontSize: 20, fontWeight: 600, padding: '12px 14px' }} autoFocus required placeholder="Ex.: Ritmo, Noturno, Loja de Presets…" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Em uma frase</label>
            <input className="input" placeholder="O que é, para quem, por quê." value={tagline} onChange={(e) => setTagline(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">A ideia (opcional — vira a seção “Visão”)</label>
            <textarea className="textarea" rows={4} placeholder="Conte livremente. Você pode detalhar depois — ou pedir ao Claude para planejar." value={body} onChange={(e) => setBody(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Começa como</label>
            <div className="row-wrap" style={{ gap: 8 }}>
              {STARTS.map((s) => (
                <button type="button" key={s} className={`chip ${status === s ? 'on' : ''}`} style={{ height: 32, padding: '0 12px' }} onClick={() => setStatus(s)}>
                  <span className="dot" style={{ color: STATUS_META[s].color }} /> {STATUS_META[s].label}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="label">Prioridade</label>
            <div className="row-wrap" style={{ gap: 8 }}>
              {PRIORITIES.map((p) => (
                <button type="button" key={p} className={`chip ${priority === p ? 'on' : ''}`} style={{ height: 32, padding: '0 12px' }} onClick={() => setPriority(p)}>
                  <span className="mono" style={{ color: PRIORITY_META[p].color }}>{p}</span> {PRIORITY_META[p].label}
                </button>
              ))}
            </div>
          </div>
          <div className="grid g2">
            <div className="field">
              <label className="label">Pilar estratégico</label>
              <select className="select" value={pillar} onChange={(e) => setPillar(e.target.value)}>
                <option value="">Nenhum (experimento livre)</option>
                {pillars.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="label">Prazo (opcional)</label>
              <input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label className="label">Tags</label>
            <ChipsInput value={tags} onChange={setTags} placeholder="app, conteúdo, evento…" />
          </div>
        </div>
      </div>

      <aside className="col" style={{ gap: 18, position: 'sticky', top: 90, alignSelf: 'start' }}>
        <div className="card glow-border" style={{ padding: 28, textAlign: 'center' }}>
          <div className="eyebrow" style={{ justifyContent: 'center' }}>
            Pré-visualização
          </div>
          <div style={{ display: 'grid', placeItems: 'center', margin: '22px 0' }}>
            <ProjectIcon slug={slug} icon={emoji ? { emoji } : {}} size={132} halo />
          </div>
          <div style={{ fontSize: 22, fontWeight: 650, letterSpacing: '-0.02em' }}>{title || 'Sua ideia'}</div>
          <div className="small muted" style={{ marginTop: 6, minHeight: 20 }}>
            {tagline}
          </div>
          <div className="row" style={{ justifyContent: 'center', gap: 8, marginTop: 14 }}>
            <StatusBadge status={status} />
            <PriorityBadge priority={priority} />
          </div>
          <div className="mono tiny faint" style={{ marginTop: 16 }}>
            /p/{slug}
          </div>
          <div className="field" style={{ marginTop: 18, textAlign: 'left' }}>
            <label className="label">Emoji no ícone (opcional)</label>
            <input className="input" maxLength={4} placeholder="O ícone é gerado do nome — ou use um emoji 🚀" value={emoji} onChange={(e) => setEmoji(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-primary" style={{ height: 46, fontSize: 15 }} disabled={busy || !title.trim()}>
          Criar projeto <ArrowRight size={17} />
        </button>
        <p className="tiny faint" style={{ textAlign: 'center', margin: 0 }}>
          Cria a pasta <span className="mono">hub/projects/{slug}/</span> com project.md e a memória do Claude.
        </p>
      </aside>
    </form>
  )
}
