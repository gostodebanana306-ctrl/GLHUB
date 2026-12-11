'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Archive, Calendar, CheckCircle2, Link2, PencilLine, Settings2, Shuffle, Wand2 } from 'lucide-react'
import { Avatar, AvatarStack } from '../Avatar'
import { useHub } from '../HubProvider'
import { Modal } from '../Modal'
import { ChipsInput, Dropdown, InlineText } from '../fields'
import { DueLabel, HealthChip, PriorityBadge, ProgressRing, ProjectIcon, projectAccent, StatusBadge } from '../ui'
import { archiveProjectAction, updateProject } from '@/app/actions'
import { projectHealth, projectProgress, taskCounts } from '@/lib/derive'
import { GLYPH_LABELS, GLYPHS, resolveIcon } from '@/lib/icon'
import { PRIORITIES, PROJECT_STATUSES, type IconSpec, type Pillar, type Project, type ProjectLink } from '@/lib/types'
import { daysUntil, formatDate, STATUS_META } from '@/lib/util'
import { githubEditUrl, STATIC } from '@/lib/mode'

export function ProjectHeader({ p, pillars, url }: { p: Project; pillars: Pillar[]; url: string }) {
  const { canEdit, run, celebrate, toast } = useHub()
  const router = useRouter()
  const [iconOpen, setIconOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const accent = projectAccent(p.slug, p.icon)
  const progress = projectProgress(p)
  const tc = taskCounts(p)
  const health = projectHealth(p)
  const pillar = pillars.find((x) => x.id === p.pillar)
  const phasesDone = p.phases.filter((x) => x.status === 'concluida').length

  const save = (patch: Parameters<typeof updateProject>[1], msg?: string) => run(updateProject(p.slug, patch), msg)

  const complete = async () => {
    const r = await save({ status: 'concluido' }, `${p.title} concluído! 🎉`)
    if (r.ok) celebrate()
  }

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
    toast('Link copiado')
  }

  return (
    <section className="card hero reveal" style={{ padding: 0 }}>
      <div
        className="hero-bg"
        style={{
          background: `radial-gradient(700px 260px at 0% 0%, color-mix(in srgb, ${accent.a} 30%, transparent), transparent 70%), radial-gradient(500px 240px at 100% 0%, color-mix(in srgb, ${accent.c} 18%, transparent), transparent 70%)`,
        }}
      />
      <div style={{ padding: '30px 30px 24px', display: 'flex', gap: 26, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <button
          onClick={() => canEdit && setIconOpen(true)}
          title={canEdit ? 'Personalizar ícone' : undefined}
          style={{ background: 'none', border: 0, padding: 0, cursor: canEdit ? 'pointer' : 'default' }}
        >
          <ProjectIcon slug={p.slug} icon={p.icon} size={104} halo />
        </button>

        <div className="grow" style={{ minWidth: 280 }}>
          <div className="row-wrap" style={{ gap: 8, marginBottom: 10 }}>
            <Dropdown
              value={p.status}
              disabled={!canEdit}
              onChange={async (s) => {
                const r = await save({ status: s }, `Status: ${STATUS_META[s].label}`)
                if (r.ok && s === 'concluido') celebrate()
              }}
              options={PROJECT_STATUSES.map((s) => ({ value: s, label: <StatusBadge status={s} />, hint: STATUS_META[s].hint }))}
              trigger={<StatusBadge status={p.status} />}
            />
            <Dropdown
              value={p.priority}
              disabled={!canEdit}
              onChange={(v) => save({ priority: v }, `Prioridade ${v}`)}
              options={PRIORITIES.map((v) => ({ value: v, label: <PriorityBadge priority={v} full /> }))}
              trigger={<PriorityBadge priority={p.priority} full />}
            />
            <HealthChip {...health} />
            {pillar && (
              <span className="chip" style={{ color: pillar.color ?? 'var(--accent)' }}>
                <span className="dot" />
                <span style={{ color: 'var(--text-2)' }}>{pillar.title}</span>
              </span>
            )}
            {p.tags.map((t) => (
              <Link key={t} href={`/projetos?tag=${encodeURIComponent(t)}`} className="chip chip-tag">
                {t}
              </Link>
            ))}
          </div>
          <h1 className="display" style={{ fontSize: 'clamp(36px, 4.6vw, 58px)' }}>
            <InlineText value={p.title} disabled={!canEdit} onSave={(v) => v && save({ title: v })} />
          </h1>
          <p className="lead" style={{ marginTop: 10 }}>
            <InlineText
              value={p.tagline}
              disabled={!canEdit}
              placeholder="Uma frase que explica a ideia…"
              onSave={(v) => save({ tagline: v })}
            />
          </p>
          <div className="row-wrap" style={{ marginTop: 18, gap: 18 }}>
            <span className="row small muted" style={{ gap: 8 }}>
              {p.owner && <Avatar id={p.owner} size="sm" />}
              <span>
                Liderado por <strong style={{ color: 'var(--text)' }}>{p.owner ? <OwnerName id={p.owner} /> : '—'}</strong>
              </span>
            </span>
            <AvatarStack ids={p.members} size="sm" max={6} />
            <span className="row small muted" style={{ gap: 6 }}>
              <Calendar size={14} />
              {p.start ? formatDate(p.start) : 'sem início'} → {p.due ? formatDate(p.due, true) : 'sem prazo'}
              {p.status !== 'concluido' && p.due && (daysUntil(p.due) ?? 99) <= 14 && (
                <>
                  {' · '}
                  <DueLabel due={p.due} />
                </>
              )}
            </span>
          </div>
        </div>

        <div className="col" style={{ alignItems: 'center', gap: 10, minWidth: 140 }}>
          <ProgressRing value={progress} size={108} stroke={8} color={undefined} />
          <div className="tiny muted" style={{ textAlign: 'center' }}>
            {phasesDone}/{p.phases.length} fases · {tc.done}/{tc.total} tarefas
          </div>
        </div>
      </div>

      <div
        className="row-wrap between"
        style={{ borderTop: '1px solid var(--border)', padding: '12px 22px', gap: 10, position: 'relative', zIndex: 1 }}
      >
        <button className="btn btn-ghost btn-sm mono" onClick={copyLink} title="Copiar link indexável">
          <Link2 /> {url.replace(/^https?:\/\//, '')}
        </button>
        {canEdit && (
          <div className="row" style={{ gap: 8 }}>
            <button className="btn btn-sm" onClick={() => setDetailsOpen(true)}>
              <Settings2 /> Detalhes
            </button>
            {p.status !== 'concluido' && (
              <button className="btn btn-sm btn-primary" onClick={complete}>
                <CheckCircle2 /> Marcar como concluído
              </button>
            )}
          </div>
        )}
        {STATIC && githubEditUrl('') && (
          <a className="btn btn-sm" href={githubEditUrl(`hub/projects/${p.slug}/project.md`)} target="_blank" rel="noreferrer">
            <PencilLine /> Editar no GitHub
          </a>
        )}
      </div>

      {iconOpen && <IconEditor p={p} onClose={() => setIconOpen(false)} onSave={(icon) => save({ icon }, 'Ícone atualizado')} />}
      {detailsOpen && (
        <DetailsModal
          p={p}
          pillars={pillars}
          onClose={() => setDetailsOpen(false)}
          onArchive={async () => {
            if (!confirm(`Remover "${p.title}" do hub? (vai para hub/.lixeira e pode ser recuperado)`)) return
            const r = await run(archiveProjectAction(p.slug), 'Projeto removido')
            if (r.ok) router.push('/projetos')
          }}
        />
      )}
    </section>
  )
}

function OwnerName({ id }: { id: string }) {
  const { member } = useHub()
  return <>{member(id)?.name ?? id}</>
}

function IconEditor({ p, onClose, onSave }: { p: Project; onClose: () => void; onSave: (i: IconSpec) => void }) {
  const resolved = resolveIcon(p.slug, p.icon)
  const [spec, setSpec] = useState<IconSpec>({ ...p.icon, hue: p.icon.hue ?? resolved.hue, glyph: p.icon.glyph ?? resolved.glyph })
  return (
    <Modal
      title={
        <span className="row" style={{ gap: 8 }}>
          <Wand2 size={16} /> Ícone do projeto
        </span>
      }
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={() => setSpec({ seed: Math.random().toString(36).slice(2, 8) })}>
            <Shuffle /> Surpreenda-me
          </button>
          <button
            className="btn btn-primary"
            onClick={() => {
              onSave(spec)
              onClose()
            }}
          >
            Salvar ícone
          </button>
        </>
      }
    >
      <div className="row" style={{ gap: 26, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <ProjectIcon slug={p.slug} icon={spec} size={150} halo />
        <div className="col grow" style={{ gap: 16, minWidth: 240 }}>
          <div className="field">
            <label className="label">Cor · {spec.hue ?? resolveIcon(p.slug, spec).hue}°</label>
            <input
              type="range"
              min={0}
              max={359}
              value={spec.hue ?? resolveIcon(p.slug, spec).hue}
              onChange={(e) => setSpec({ ...spec, hue: Number(e.target.value) })}
              style={{ accentColor: `hsl(${spec.hue ?? 0} 80% 60%)` }}
            />
          </div>
          <div className="field">
            <label className="label">Forma</label>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
              {GLYPHS.map((g) => (
                <button
                  key={g}
                  title={GLYPH_LABELS[g]}
                  onClick={() => setSpec({ ...spec, glyph: g, emoji: undefined })}
                  style={{
                    background: 'none',
                    border: 0,
                    padding: 3,
                    borderRadius: 12,
                    cursor: 'pointer',
                    outline: spec.glyph === g && !spec.emoji ? '2px solid var(--accent)' : 'none',
                  }}
                >
                  <ProjectIcon slug={p.slug} icon={{ ...spec, glyph: g, emoji: undefined }} size={44} />
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <label className="label">Ou um emoji (opcional)</label>
            <input
              className="input"
              placeholder="ex.: 🚀"
              value={spec.emoji ?? ''}
              maxLength={4}
              onChange={(e) => setSpec({ ...spec, emoji: e.target.value || undefined })}
            />
          </div>
        </div>
      </div>
    </Modal>
  )
}

function DetailsModal({ p, pillars, onClose, onArchive }: { p: Project; pillars: Pillar[]; onClose: () => void; onArchive: () => void }) {
  const { members, run } = useHub()
  const [owner, setOwner] = useState(p.owner ?? '')
  const [team, setTeam] = useState<string[]>(p.members)
  const [tags, setTags] = useState<string[]>(p.tags)
  const [pillar, setPillar] = useState(p.pillar ?? '')
  const [start, setStart] = useState(p.start ?? '')
  const [due, setDue] = useState(p.due ?? '')
  const [links, setLinks] = useState<ProjectLink[]>(p.links)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setBusy(true)
    const r = await run(
      updateProject(p.slug, {
        owner: owner || undefined,
        members: team,
        tags,
        pillar: pillar || undefined,
        start: start || undefined,
        due: due || undefined,
        links: links.filter((l) => l.url.trim()),
      }),
      'Detalhes salvos',
    )
    setBusy(false)
    if (r.ok) onClose()
  }

  return (
    <Modal
      title="Detalhes do projeto"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost btn-danger" onClick={onArchive} style={{ marginRight: 'auto' }}>
            <Archive /> Remover do hub
          </button>
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={submit} disabled={busy}>
            Salvar
          </button>
        </>
      }
    >
      <div className="col" style={{ gap: 16 }}>
        <div className="grid g2">
          <div className="field">
            <label className="label">Responsável</label>
            <select className="select" value={owner} onChange={(e) => setOwner(e.target.value)}>
              <option value="">—</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label className="label">Pilar estratégico</label>
            <select className="select" value={pillar} onChange={(e) => setPillar(e.target.value)}>
              <option value="">Nenhum</option>
              {pillars.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label">Equipe</label>
          <div className="row-wrap" style={{ gap: 6 }}>
            {members.map((m) => {
              const on = team.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`chip ${on ? 'on' : ''}`}
                  style={{ height: 30, paddingLeft: 4 }}
                  onClick={() => setTeam(on ? team.filter((x) => x !== m.id) : [...team, m.id])}
                >
                  <Avatar id={m.id} size="sm" /> {m.name}
                </button>
              )
            })}
          </div>
        </div>
        <div className="grid g2">
          <div className="field">
            <label className="label">Início</label>
            <input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="field">
            <label className="label">Prazo final</label>
            <input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label className="label">Tags</label>
          <ChipsInput value={tags} onChange={setTags} placeholder="Digite e pressione Enter" />
        </div>
        <div className="field">
          <label className="label">Links</label>
          <div className="col" style={{ gap: 8 }}>
            {links.map((l, i) => (
              <div key={i} className="row" style={{ gap: 8 }}>
                <input
                  className="input"
                  style={{ width: 160 }}
                  placeholder="Nome"
                  value={l.label}
                  onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                />
                <input
                  className="input"
                  placeholder="https://"
                  value={l.url}
                  onChange={(e) => setLinks(links.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))}
                />
                <button className="btn btn-ghost icon-btn" onClick={() => setLinks(links.filter((_, j) => j !== i))}>
                  ×
                </button>
              </div>
            ))}
            <button className="btn btn-sm" style={{ width: 'fit-content' }} onClick={() => setLinks([...links, { label: '', url: '' }])}>
              + Adicionar link
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
