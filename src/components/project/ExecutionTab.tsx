'use client'
import { Fragment, useState } from 'react'
import { Check, ChevronDown, ChevronUp, Columns3, Layers, Plus, StickyNote, Trash2, User } from 'lucide-react'
import { useHub } from '../HubProvider'
import { Dropdown, InlineText, MemberPicker } from '../fields'
import { Bar, DueLabel } from '../ui'
import { addPhase, addTask, deletePhase, deleteTask, movePhase, updatePhase, updateTask } from '@/app/actions'
import { allTasks, phaseProgress } from '@/lib/derive'
import { PHASE_STATUSES, TASK_STATUSES, type Phase, type Project, type Task, type TaskStatus } from '@/lib/types'
import { formatDate, PHASE_META, TASK_META } from '@/lib/util'

export function ExecutionTab({ p }: { p: Project }) {
  const { me } = useHub()
  const [view, setView] = useState<'fases' | 'quadro'>('fases')
  const [mine, setMine] = useState(false)
  const [focus, setFocus] = useState<string | null>(null)

  return (
    <div className="col" style={{ gap: 20 }}>
      {p.phases.length > 0 && (
        <div className="card card-pad">
          <div className="row between" style={{ marginBottom: 16 }}>
            <div>
              <div className="eyebrow">Jornada</div>
              <div className="small muted" style={{ marginTop: 2 }}>
                Cada etapa do projeto, do começo à entrega
              </div>
            </div>
          </div>
          <div className="journey">
            {p.phases.map((ph, i) => {
              const prog = phaseProgress(ph)
              const cls = ph.status === 'concluida' ? 'done' : ph.status === 'em-andamento' ? 'active' : ''
              return (
                <button
                  key={ph.id}
                  className={`jstep ${cls} ${focus === ph.id ? 'sel' : ''}`}
                  onClick={() => {
                    setFocus(ph.id)
                    setView('fases')
                    setTimeout(() => document.getElementById(`fase-${ph.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
                  }}
                >
                  <div className="node">{ph.status === 'concluida' ? <Check size={15} strokeWidth={3} /> : i + 1}</div>
                  <div className="line" />
                  <div className="jtitle">{ph.title}</div>
                  <div className="jmeta">
                    {ph.status === 'concluida' ? 'concluída' : `${prog}%`}
                    {ph.end ? ` · ${formatDate(ph.end)}` : ''}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="row between" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="seg">
          <button className={view === 'fases' ? 'on' : ''} onClick={() => setView('fases')}>
            <Layers /> Por fase
          </button>
          <button className={view === 'quadro' ? 'on' : ''} onClick={() => setView('quadro')}>
            <Columns3 /> Quadro de tarefas
          </button>
        </div>
        {me && (
          <button className={`chip ${mine ? 'on' : ''}`} onClick={() => setMine(!mine)}>
            <User size={13} /> Só minhas tarefas
          </button>
        )}
      </div>

      {view === 'fases' ? <PhaseList p={p} mine={mine ? me : null} /> : <TaskBoard p={p} mine={mine ? me : null} />}
    </div>
  )
}

function PhaseList({ p, mine }: { p: Project; mine: string | null }) {
  const { canEdit, run } = useHub()
  const [newPhase, setNewPhase] = useState('')
  return (
    <div className="col" style={{ gap: 16 }}>
      {p.phases.map((ph, i) => (
        <PhaseCard key={ph.id} p={p} ph={ph} index={i} total={p.phases.length} mine={mine} />
      ))}
      {!p.phases.length && (
        <div className="card empty">
          <Layers />
          <strong style={{ color: 'var(--text)' }}>Nenhuma fase ainda</strong>
          <span className="small">
            Quebre o projeto em etapas — ou peça ao Claude: <code className="mono">/planejar-projeto {p.slug}</code>
          </span>
        </div>
      )}
      {canEdit && (
        <form
          className="card row"
          style={{ padding: 10, gap: 8, borderStyle: 'dashed' }}
          onSubmit={async (e) => {
            e.preventDefault()
            if (!newPhase.trim()) return
            const r = await run(addPhase(p.slug, newPhase), 'Fase adicionada')
            if (r.ok) setNewPhase('')
          }}
        >
          <Plus size={16} className="faint" style={{ marginLeft: 8 }} />
          <input className="input-bare" placeholder="Nova fase (ex.: Descoberta, MVP, Lançamento)…" value={newPhase} onChange={(e) => setNewPhase(e.target.value)} />
          <button className="btn btn-sm" disabled={!newPhase.trim()}>
            Adicionar fase
          </button>
        </form>
      )}
    </div>
  )
}

function PhaseCard({ p, ph, index, total, mine }: { p: Project; ph: Phase; index: number; total: number; mine: string | null }) {
  const { canEdit, run, celebrate } = useHub()
  const [title, setTitle] = useState('')
  const [collapsed, setCollapsed] = useState(ph.status === 'concluida')
  const prog = phaseProgress(ph)
  const tasks = mine ? ph.tasks.filter((t) => t.assignee === mine) : ph.tasks
  const color = PHASE_META[ph.status].color

  return (
    <div id={`fase-${ph.id}`} className="card" style={{ scrollMarginTop: 90 }}>
      <div style={{ padding: '18px 20px 14px' }}>
        <div className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 11,
              display: 'grid',
              placeItems: 'center',
              fontWeight: 700,
              flex: 'none',
              background: `color-mix(in srgb, ${color} 16%, transparent)`,
              color,
              border: `1px solid color-mix(in srgb, ${color} 35%, transparent)`,
            }}
          >
            {ph.status === 'concluida' ? <Check size={16} strokeWidth={3} /> : index + 1}
          </div>
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="row-wrap" style={{ gap: 10 }}>
              <h3 className="h3" style={{ fontSize: 16.5 }}>
                <InlineText value={ph.title} disabled={!canEdit} onSave={(v) => v && run(updatePhase(p.slug, ph.id, { title: v }))} />
              </h3>
              <Dropdown
                value={ph.status}
                disabled={!canEdit}
                onChange={async (s) => {
                  const r = await run(updatePhase(p.slug, ph.id, { status: s }), `Fase ${PHASE_META[s].label.toLowerCase()}`)
                  if (r.ok && s === 'concluida') celebrate()
                }}
                options={PHASE_STATUSES.map((s) => ({ value: s, label: PHASE_META[s].label }))}
                trigger={
                  <span className="chip" style={{ color }}>
                    <span className="dot" />
                    <span style={{ color: 'var(--text-2)' }}>{PHASE_META[ph.status].label}</span>
                  </span>
                }
              />
            </div>
            <div className="small muted" style={{ marginTop: 4 }}>
              <InlineText
                value={ph.goal ?? ''}
                disabled={!canEdit}
                placeholder="Qual o objetivo desta fase?"
                onSave={(v) => run(updatePhase(p.slug, ph.id, { goal: v || undefined }))}
              />
            </div>
          </div>
          <div className="row hide-sm" style={{ gap: 6 }}>
            <DateField value={ph.start} disabled={!canEdit} onChange={(v) => run(updatePhase(p.slug, ph.id, { start: v }))} title="Início" />
            <span className="faint">→</span>
            <DateField value={ph.end} disabled={!canEdit} onChange={(v) => run(updatePhase(p.slug, ph.id, { end: v }))} title="Fim" />
          </div>
          <div className="row hover-reveal" style={{ gap: 2 }}>
            {canEdit && (
              <>
                <button className="btn btn-ghost btn-xs icon-btn" disabled={index === 0} onClick={() => run(movePhase(p.slug, ph.id, -1))} title="Subir">
                  <ChevronUp />
                </button>
                <button className="btn btn-ghost btn-xs icon-btn" disabled={index === total - 1} onClick={() => run(movePhase(p.slug, ph.id, 1))} title="Descer">
                  <ChevronDown />
                </button>
                <button
                  className="btn btn-ghost btn-xs icon-btn btn-danger"
                  title="Remover fase"
                  onClick={() => confirm(`Remover a fase "${ph.title}" e suas ${ph.tasks.length} tarefas?`) && run(deletePhase(p.slug, ph.id), 'Fase removida')}
                >
                  <Trash2 />
                </button>
              </>
            )}
          </div>
        </div>
        <div className="row" style={{ gap: 12, marginTop: 14 }}>
          <div className="grow">
            <Bar value={prog} height={5} color={ph.status === 'concluida' ? 'var(--good)' : undefined} />
          </div>
          <span className="tiny mono muted">
            {ph.tasks.filter((t) => t.status === 'done').length}/{ph.tasks.length}
          </span>
          {ph.tasks.length > 0 && (
            <button className="btn btn-ghost btn-xs" onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? 'mostrar' : 'ocultar'}
            </button>
          )}
        </div>
      </div>
      {!collapsed && (
        <div style={{ padding: '0 10px 10px' }}>
          {tasks.map((t) => (
            <TaskRow key={t.id} p={p} t={t} />
          ))}
          {mine && !tasks.length && <div className="tiny faint" style={{ padding: '6px 12px' }}>Nenhuma tarefa sua nesta fase.</div>}
        </div>
      )}
      {canEdit && (
        <form
          style={{ borderTop: '1px solid var(--border)', padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 10 }}
          onSubmit={async (e) => {
            e.preventDefault()
            if (!title.trim()) return
            const r = await run(addTask(p.slug, ph.id, title))
            if (r.ok) {
              setTitle('')
              setCollapsed(false)
            }
          }}
        >
          <Plus size={15} className="faint" />
          <input className="input-bare small" placeholder="Adicionar tarefa e pressionar Enter…" value={title} onChange={(e) => setTitle(e.target.value)} />
        </form>
      )}
    </div>
  )
}

const NEXT: Record<TaskStatus, TaskStatus> = { todo: 'doing', doing: 'review', review: 'done', done: 'todo' }

function TaskRow({ p, t, phaseLabel }: { p: Project; t: Task; phaseLabel?: string }) {
  const { canEdit, run } = useHub()
  const [notesOpen, setNotesOpen] = useState(false)
  const [notes, setNotes] = useState(t.notes ?? '')
  const done = t.status === 'done'
  const set = (patch: Parameters<typeof updateTask>[2]) => run(updateTask(p.slug, t.id, patch))
  const m = TASK_META[t.status]
  return (
    <>
      <div className={`task ${done ? 'is-done' : ''}`}>
        <button className={`check ${done ? 'on' : ''}`} disabled={!canEdit} onClick={() => set({ status: done ? 'todo' : 'done' })} aria-label="Concluir tarefa">
          {done && <Check />}
        </button>
        <div className="t-title small">
          <InlineText value={t.title} disabled={!canEdit} onSave={(v) => v && set({ title: v })} />
          {phaseLabel && <span className="tiny faint"> · {phaseLabel}</span>}
          {t.notes && !notesOpen && (
            <div className="tiny faint truncate" style={{ marginTop: 2 }}>
              {t.notes}
            </div>
          )}
        </div>
        <div className="t-actions">
          {canEdit && (
            <>
              <button className="btn btn-ghost btn-xs icon-btn" title="Notas" onClick={() => setNotesOpen(!notesOpen)}>
                <StickyNote />
              </button>
              <button className="btn btn-ghost btn-xs icon-btn btn-danger" title="Remover" onClick={() => run(deleteTask(p.slug, t.id))}>
                <Trash2 />
              </button>
            </>
          )}
        </div>
        <span className="hide-sm">
          {t.due || canEdit ? <DateField value={t.due} disabled={!canEdit} onChange={(v) => set({ due: v ?? '' })} compact done={done} /> : null}
        </span>
        <button
          className="status-pill"
          disabled={!canEdit}
          title="Clique para avançar"
          onClick={() => set({ status: NEXT[t.status] })}
          style={{ color: m.color, background: `color-mix(in srgb, ${m.color} 13%, transparent)` }}
        >
          {m.label}
        </button>
        <MemberPicker value={t.assignee} disabled={!canEdit} onChange={(id) => set({ assignee: id })} />
      </div>
      {notesOpen && (
        <div style={{ padding: '0 10px 10px 40px' }}>
          <textarea
            className="textarea small"
            autoFocus
            rows={3}
            value={notes}
            placeholder="Notas, links, contexto…"
            onChange={(e) => setNotes(e.target.value)}
            onBlur={() => {
              if (notes !== (t.notes ?? '')) set({ notes })
              setNotesOpen(false)
            }}
          />
        </div>
      )}
    </>
  )
}

function DateField({
  value,
  onChange,
  disabled,
  title,
  compact,
  done,
}: {
  value?: string
  onChange: (v: string | undefined) => void
  disabled?: boolean
  title?: string
  compact?: boolean
  done?: boolean
}) {
  const [editing, setEditing] = useState(false)
  if (editing && !disabled)
    return (
      <input
        type="date"
        className="input"
        autoFocus
        defaultValue={value}
        style={{ width: 150, padding: '3px 8px', fontSize: 12 }}
        onBlur={(e) => {
          setEditing(false)
          if (e.target.value !== (value ?? '')) onChange(e.target.value || undefined)
        }}
        onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
      />
    )
  return (
    <button
      type="button"
      title={title}
      onClick={() => setEditing(true)}
      disabled={disabled}
      style={{ background: 'none', border: 0, padding: '2px 4px', cursor: disabled ? 'default' : 'pointer', borderRadius: 6 }}
    >
      {compact ? (
        value ? (
          done ? (
            <span className="tiny faint">{formatDate(value)}</span>
          ) : (
            <DueLabel due={value} />
          )
        ) : (
          <span className="tiny faint hover-reveal">
            + prazo
          </span>
        )
      ) : (
        <span className="tiny muted">{value ? formatDate(value) : '—'}</span>
      )}
    </button>
  )
}

function TaskBoard({ p, mine }: { p: Project; mine: string | null }) {
  const { canEdit, run } = useHub()
  const [over, setOver] = useState<TaskStatus | null>(null)
  const tasks = allTasks(p).filter((t) => !mine || t.assignee === mine)
  return (
    <div className="kanban" style={{ gridAutoColumns: 'minmax(250px, 1fr)' }}>
      {TASK_STATUSES.map((s) => {
        const col = tasks.filter((t) => t.status === s)
        return (
          <div
            key={s}
            className={`kcol ${over === s ? 'over' : ''}`}
            onDragOver={(e) => {
              if (!canEdit) return
              e.preventDefault()
              setOver(s)
            }}
            onDragLeave={() => setOver(null)}
            onDrop={(e) => {
              setOver(null)
              const id = e.dataTransfer.getData('text/plain')
              const t = tasks.find((x) => x.id === id)
              if (t && t.status !== s) run(updateTask(p.slug, id, { status: s }))
            }}
          >
            <div className="kcol-head">
              <span style={{ width: 8, height: 8, borderRadius: 9, background: TASK_META[s].color }} />
              {TASK_META[s].label}
              <span className="n">{col.length}</span>
            </div>
            {col.map((t) => (
              <Fragment key={t.id}>
                <div
                  className="kitem"
                  draggable={canEdit}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
                  style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
                >
                  <div className="small" style={{ fontWeight: 550, textDecoration: s === 'done' ? 'line-through' : undefined, color: s === 'done' ? 'var(--faint)' : undefined }}>
                    {t.title}
                  </div>
                  <div className="row between">
                    <span className="chip" style={{ height: 20, fontSize: 11 }}>
                      {t.phaseTitle}
                    </span>
                    <span className="row" style={{ gap: 8 }}>
                      {t.due && s !== 'done' && <DueLabel due={t.due} />}
                      <MemberPicker value={t.assignee} disabled={!canEdit} onChange={(id) => run(updateTask(p.slug, t.id, { assignee: id }))} />
                    </span>
                  </div>
                </div>
              </Fragment>
            ))}
          </div>
        )
      })}
    </div>
  )
}
