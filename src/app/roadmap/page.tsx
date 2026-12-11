import type { Metadata } from 'next'
import Link from 'next/link'
import { listProjects } from '@/lib/store'
import { phaseProgress, priorityRank, projectProgress } from '@/lib/derive'
import { iconColors, resolveIcon } from '@/lib/icon'
import { parseDate, PHASE_META } from '@/lib/util'
import { PriorityBadge, ProjectIcon } from '@/components/ui'
import { STATIC } from '@/lib/mode'

export const metadata: Metadata = { title: 'Roadmap', description: 'Linha do tempo de todas as fases dos projetos.' }

const DAY = 86400000
const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export default async function RoadmapPage({ searchParams }: { searchParams: Promise<{ todos?: string }> }) {
  // No site estático mostramos tudo (não há como alternar sem servidor).
  const sp = STATIC ? { todos: '1' } : await searchParams
  const all = await listProjects()
  const projects = all
    .filter((p) => sp.todos || p.status !== 'concluido')
    .sort((a, b) => priorityRank(b) - priorityRank(a))

  // Intervalo visível: do mais cedo ao mais tarde, com folga, sempre incluindo hoje.
  const dates: number[] = [Date.now()]
  for (const p of projects) {
    for (const d of [p.start, p.due]) if (parseDate(d)) dates.push(parseDate(d)!.getTime())
    for (const ph of p.phases) for (const d of [ph.start, ph.end]) if (parseDate(d)) dates.push(parseDate(d)!.getTime())
  }
  const s0 = new Date(Math.min(...dates) - 7 * DAY)
  const start = new Date(s0.getFullYear(), s0.getMonth(), 1).getTime()
  const e0 = new Date(Math.max(...dates) + 14 * DAY)
  const end = new Date(e0.getFullYear(), e0.getMonth() + 1, 1).getTime()
  const span = end - start
  const pct = (t: number) => ((t - start) / span) * 100

  const months: { label: string; w: number }[] = []
  for (let d = new Date(start); d.getTime() < end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    const next = new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime()
    months.push({ label: `${MONTHS[d.getMonth()]}${d.getMonth() === 0 ? ` ${d.getFullYear()}` : ''}`, w: ((next - d.getTime()) / span) * 100 })
  }
  const today = pct(Date.now())

  return (
    <div className="col" style={{ gap: 24 }}>
      <header className="reveal row between" style={{ alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <div className="eyebrow">Linha do tempo</div>
          <h1 className="display h1" style={{ marginTop: 8 }}>
            Roadmap <span className="italic-serif grad-text">do grupo.</span>
          </h1>
          <p className="lead" style={{ marginTop: 10 }}>
            Todas as fases de todos os projetos em uma só visão. A linha laranja é hoje.
          </p>
        </div>
        {!STATIC && (
          <Link href={sp.todos ? '/roadmap' : '/roadmap?todos=1'} className="btn btn-sm">
            {sp.todos ? 'Ocultar concluídos' : 'Mostrar concluídos'}
          </Link>
        )}
      </header>

      <div className="gantt reveal">
        <div className="gantt-inner" style={{ minWidth: Math.max(900, months.length * 150 + 240) }}>
          <div className="gantt-row" style={{ minHeight: 0, borderBottom: '1px solid var(--border)' }}>
            <div className="gantt-label tiny faint" style={{ textTransform: 'uppercase', letterSpacing: '.1em', fontWeight: 600 }}>
              Projeto / fase
            </div>
            <div className="gantt-months" style={{ border: 0 }}>
              {months.map((m, i) => (
                <div key={i} className="gantt-month" style={{ width: `${m.w}%` }}>
                  {m.label}
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', left: 240, right: 0, top: 0, bottom: 0, pointerEvents: 'none' }}>
              <div className="gantt-today" style={{ left: `${today}%` }} />
              {months.reduce<{ acc: number; els: React.ReactNode[] }>(
                (st, m, i) => {
                  st.els.push(<div key={i} style={{ position: 'absolute', top: 0, bottom: 0, left: `${st.acc}%`, width: 1, background: 'var(--border)' }} />)
                  st.acc += m.w
                  return st
                },
                { acc: 0, els: [] },
              ).els}
            </div>
            {projects.map((p) => {
              const c = iconColors(resolveIcon(p.slug, p.icon).hue)
              const ps = parseDate(p.start ?? p.phases.find((x) => x.start)?.start)?.getTime()
              const pe = parseDate(p.due ?? [...p.phases].reverse().find((x) => x.end)?.end)?.getTime()
              const dated = p.phases.filter((ph) => parseDate(ph.start) && parseDate(ph.end))
              return (
                <div key={p.slug}>
                  <div className="gantt-row" style={{ background: 'var(--panel)' }}>
                    <Link href={`/p/${p.slug}?aba=execucao`} className="gantt-label">
                      <ProjectIcon slug={p.slug} icon={p.icon} size={26} />
                      <span className="grow truncate" style={{ fontWeight: 650 }}>
                        {p.title}
                      </span>
                      <PriorityBadge priority={p.priority} />
                    </Link>
                    <div className="gantt-track">
                      {ps && pe && (
                        <div
                          title={`${p.title} · ${projectProgress(p)}%`}
                          style={{
                            position: 'absolute',
                            top: '50%',
                            height: 6,
                            transform: 'translateY(-50%)',
                            left: `${pct(ps)}%`,
                            width: `${Math.max(0.6, pct(pe + DAY) - pct(ps))}%`,
                            borderRadius: 6,
                            background: `linear-gradient(90deg, ${c.a}, ${c.c})`,
                            opacity: 0.85,
                            boxShadow: `0 0 14px -2px ${c.a}`,
                          }}
                        />
                      )}
                      {!ps && !pe && <span className="tiny faint" style={{ position: 'absolute', left: 12, top: 18 }}>sem datas definidas</span>}
                    </div>
                  </div>
                  {dated.map((ph) => {
                    const a = parseDate(ph.start)!.getTime()
                    const b = parseDate(ph.end)!.getTime() + DAY
                    const prog = phaseProgress(ph)
                    const col = ph.status === 'concluida' ? PHASE_META.concluida.color : c.b
                    return (
                      <div key={ph.id} className="gantt-row" style={{ minHeight: 42 }}>
                        <div className="gantt-label small muted" style={{ paddingLeft: 50 }}>
                          <span className="truncate">{ph.title}</span>
                        </div>
                        <div className="gantt-track">
                          <div
                            className="gantt-bar"
                            title={`${ph.title}: ${ph.start} → ${ph.end} · ${prog}%`}
                            style={{
                              left: `${pct(a)}%`,
                              width: `${Math.max(1.2, pct(b) - pct(a))}%`,
                              height: 22,
                              background: ph.status === 'concluida' ? `color-mix(in srgb, ${col} 70%, #0a0a12)` : `linear-gradient(90deg, ${c.b}, ${c.a})`,
                              opacity: ph.status === 'pendente' ? 0.55 : 1,
                            }}
                          >
                            <div className="fill" style={{ width: `${prog}%` }} />
                            <span>{prog}%</span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      {!projects.length && <div className="card empty">Nenhum projeto para mostrar.</div>}
    </div>
  )
}
