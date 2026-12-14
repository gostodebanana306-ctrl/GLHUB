'use client'
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { Columns3, LayoutGrid, List, Plus, Search } from 'lucide-react'
import { ProjectCard } from './ProjectCard'
import { AvatarStack } from './Avatar'
import { useHub } from './HubProvider'
import { Bar, DueLabel, HealthChip, PriorityBadge, ProjectIcon, StatusBadge } from './ui'
import { updateProject } from '@/app/actions'
import type { CardData } from '@/lib/derive'
import { PRIORITIES, PROJECT_STATUSES, type Pillar, type ProjectStatus } from '@/lib/types'
import { PRIORITY_META, STATUS_META } from '@/lib/util'

type View = 'galeria' | 'quadro' | 'lista'
type Sort = 'prioridade' | 'recentes' | 'progresso' | 'nome'

export function ProjectsBrowser({
  cards,
  pillars,
  initialStatus,
  initialTag,
}: {
  cards: CardData[]
  pillars: Pillar[]
  initialStatus?: string
  initialTag?: string
}) {
  const { canEdit } = useHub()
  const [view, setView] = useState<View>('galeria')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<string | null>(
    initialStatus && (PROJECT_STATUSES as readonly string[]).includes(initialStatus) ? initialStatus : null,
  )
  const [prio, setPrio] = useState<string | null>(null)
  const [tag, setTag] = useState<string | null>(initialTag ?? null)
  const [pillar, setPillar] = useState<string | null>(null)
  const [sort, setSort] = useState<Sort>('prioridade')

  // Site estático: o HTML é o mesmo para qualquer filtro, então ?status= e ?tag= são lidos no navegador.
  useEffect(() => {
    if (process.env.HUB_STATIC !== '1') return
    const sp = new URLSearchParams(window.location.search)
    const st = sp.get('status')
    if (st && (PROJECT_STATUSES as readonly string[]).includes(st)) setStatus(st)
    if (sp.get('tag')) setTag(sp.get('tag'))
  }, [])

  const tags = useMemo(() => [...new Set(cards.flatMap((c) => c.tags))].sort(), [cards])

  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const filtered = cards
    .filter((c) => !q || norm(`${c.title} ${c.tagline} ${c.tags.join(' ')}`).includes(norm(q)))
    .filter((c) => !status || view === 'quadro' || c.status === status)
    .filter((c) => !prio || c.priority === prio)
    .filter((c) => !tag || c.tags.includes(tag))
    .filter((c) => !pillar || c.pillar === pillar)
    .sort((a, b) => {
      if (sort === 'recentes') return b.updated.localeCompare(a.updated)
      if (sort === 'progresso') return b.progress - a.progress
      if (sort === 'nome') return a.title.localeCompare(b.title)
      return PRIORITY_META[b.priority].weight - PRIORITY_META[a.priority].weight || b.ice - a.ice
    })

  return (
    <div className="col" style={{ gap: 18 }}>
      <div className="row-wrap between" style={{ gap: 12 }}>
        <div className="row" style={{ gap: 10, flex: 1, minWidth: 260 }}>
          <div className="rel" style={{ flex: 1, maxWidth: 360 }}>
            <Search size={15} className="faint" style={{ position: 'absolute', left: 12, top: 11 }} />
            <input className="input" placeholder="Filtrar por nome, tag…" value={q} onChange={(e) => setQ(e.target.value)} style={{ paddingLeft: 34 }} />
          </div>
          <label className="filter">
            <span>Ordenar por</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="prioridade">Prioridade</option>
              <option value="recentes">Mais recentes</option>
              <option value="progresso">Progresso</option>
              <option value="nome">Nome</option>
            </select>
          </label>
        </div>
        <div className="row" style={{ gap: 10 }}>
          <div className="seg">
            <button className={view === 'galeria' ? 'on' : ''} onClick={() => setView('galeria')}>
              <LayoutGrid /> Galeria
            </button>
            <button className={view === 'quadro' ? 'on' : ''} onClick={() => setView('quadro')}>
              <Columns3 /> Quadro
            </button>
            <button className={view === 'lista' ? 'on' : ''} onClick={() => setView('lista')}>
              <List /> Lista
            </button>
          </div>
        </div>
      </div>

      {/* Filtros compactos: um seletor por critério, em vez de dezenas de botões. */}
      <div className="filters">
        {view !== 'quadro' && (
          <FilterSelect label="Estágio" value={status} onChange={setStatus}
            options={PROJECT_STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label }))} />
        )}
        <FilterSelect label="Prioridade" value={prio} onChange={setPrio}
          options={PRIORITIES.map((p) => ({ value: p, label: `${p} · ${PRIORITY_META[p].label}` }))} />
        {pillars.length > 0 && (
          <FilterSelect label="Pilar" value={pillar} onChange={setPillar} options={pillars.map((p) => ({ value: p.id, label: p.title }))} />
        )}
        {tags.length > 0 && <FilterSelect label="Tag" value={tag} onChange={setTag} options={tags.map((t) => ({ value: t, label: `#${t}` }))} />}
        {(status || prio || pillar || tag || q) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(null); setPrio(null); setPillar(null); setTag(null); setQ('') }}>
            Limpar filtros
          </button>
        )}
        <span className="tiny faint" style={{ marginLeft: 'auto' }}>
          {filtered.length} de {cards.length} projeto{cards.length === 1 ? '' : 's'}
        </span>
      </div>

      {view === 'galeria' && (
        <div className="grid g3 stagger" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {filtered.map((c) => (
            <ProjectCard key={c.slug} p={c} />
          ))}
          {canEdit && (
            <Link href="/novo" className="card hoverable empty" style={{ borderStyle: 'dashed', minHeight: 240, justifyContent: 'center' }}>
              <Plus />
              <strong style={{ color: 'var(--text)' }}>Nova ideia</strong>
              <span className="small">Toda ideia merece uma página.</span>
            </Link>
          )}
        </div>
      )}
      {view === 'quadro' && <Board cards={filtered} />}
      {view === 'lista' && <ListView cards={filtered} />}
      {!filtered.length && view !== 'quadro' && <div className="card empty">Nenhum projeto com esses filtros.</div>}
    </div>
  )
}

function Board({ cards }: { cards: CardData[] }) {
  const { run, canEdit, celebrate } = useHub()
  const [over, setOver] = useState<string | null>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [local, setLocal] = useState<Record<string, ProjectStatus>>({})
  const statusOf = (c: CardData) => local[c.slug] ?? c.status

  const drop = async (s: ProjectStatus, slug: string) => {
    setOver(null)
    const c = cards.find((x) => x.slug === slug)
    if (!c || statusOf(c) === s) return
    setLocal((l) => ({ ...l, [slug]: s }))
    const r = await run(updateProject(slug, { status: s }), `${c.title} → ${STATUS_META[s].label}`)
    if (r.ok && s === 'concluido') celebrate()
    if (!r.ok) setLocal((l) => ({ ...l, [slug]: c.status }))
  }

  return (
    <div className="kanban">
      {PROJECT_STATUSES.map((s) => {
        const col = cards.filter((c) => statusOf(c) === s)
        return (
          <div
            key={s}
            className={`kcol ${over === s ? 'over' : ''}`}
            onDragOver={(e) => {
              if (!canEdit) return
              e.preventDefault()
              setOver(s)
            }}
            onDragLeave={() => setOver((o) => (o === s ? null : o))}
            onDrop={(e) => drop(s, e.dataTransfer.getData('text/plain'))}
          >
            <div className="kcol-head">
              <span style={{ width: 8, height: 8, borderRadius: 9, background: STATUS_META[s].color, boxShadow: `0 0 10px ${STATUS_META[s].color}` }} />
              {STATUS_META[s].label}
              <span className="n">{col.length}</span>
            </div>
            {col.map((c) => (
              <div
                key={c.slug}
                className={`kitem ${dragging === c.slug ? 'dragging' : ''}`}
                draggable={canEdit}
                onDragStart={(e) => {
                  e.dataTransfer.setData('text/plain', c.slug)
                  setDragging(c.slug)
                }}
                onDragEnd={() => setDragging(null)}
              >
                <Link href={`/p/${c.slug}`} className="col" style={{ gap: 10 }} draggable={false}>
                  <div className="row" style={{ gap: 10 }}>
                    <ProjectIcon slug={c.slug} icon={c.icon} size={32} />
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="truncate" style={{ fontWeight: 650 }}>
                        {c.title}
                      </div>
                      <div className="tiny faint truncate">{c.phase ?? c.tagline}</div>
                    </div>
                    <PriorityBadge priority={c.priority} />
                  </div>
                  <Bar value={c.progress} height={4} />
                  <div className="row between">
                    <AvatarStack ids={c.members} size="sm" max={3} />
                    <span className="row" style={{ gap: 8 }}>
                      <HealthChip {...c.health} />
                      <span className="tiny mono muted">{c.progress}%</span>
                    </span>
                  </div>
                </Link>
              </div>
            ))}
            {!col.length && <div className="tiny faint" style={{ textAlign: 'center', padding: 20 }}>Solte aqui</div>}
          </div>
        )
      })}
    </div>
  )
}

function ListView({ cards }: { cards: CardData[] }) {
  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {cards.map((c, i) => (
        <Link
          key={c.slug}
          href={`/p/${c.slug}`}
          className="task"
          style={{ borderRadius: 0, padding: '12px 18px', borderTop: i ? '1px solid var(--border)' : 0, gap: 14 }}
        >
          <ProjectIcon slug={c.slug} icon={c.icon} size={34} />
          <div className="grow" style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 650 }}>{c.title}</div>
            <div className="tiny muted truncate">{c.tagline}</div>
          </div>
          <span className="hide-sm">
            <StatusBadge status={c.status} />
          </span>
          <PriorityBadge priority={c.priority} />
          <div className="hide-sm" style={{ width: 120 }}>
            <Bar value={c.progress} height={4} />
          </div>
          <span className="tiny mono muted" style={{ width: 36, textAlign: 'right' }}>
            {c.progress}%
          </span>
          <span className="hide-sm" style={{ width: 90, textAlign: 'right' }}>
            <DueLabel due={c.status === 'concluido' ? undefined : c.due} />
          </span>
          <span className="hide-sm">
            <AvatarStack ids={c.members} size="sm" max={3} />
          </span>
        </Link>
      ))}
    </div>
  )
}

function FilterSelect(props: {
  label: string
  value: string | null
  onChange: (v: string | null) => void
  options: { value: string; label: string }[]
}) {
  return (
    <label className={`filter ${props.value ? 'on' : ''}`}>
      <span>{props.label}</span>
      <select value={props.value ?? ''} onChange={(e) => props.onChange(e.target.value || null)}>
        <option value="">Todos</option>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
