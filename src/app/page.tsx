import Link from 'next/link'
import { ArrowRight, CalendarClock, CheckCircle2, Flame, Rocket, Sparkles } from 'lucide-react'
import { allActivity, getStrategy, listProjects, readHub } from '@/lib/store'
import { allTasks, krProgress, priorityRank, projectProgress, toCardData } from '@/lib/derive'
import { PROJECT_STATUSES } from '@/lib/types'
import { daysUntil, STATUS_META } from '@/lib/util'
import { ActivityFeed } from '@/components/ActivityFeed'
import { Avatar } from '@/components/Avatar'
import { Greeting } from '@/components/Greeting'
import { ProjectCard } from '@/components/ProjectCard'
import { Bar, ClaudeMark, DueLabel, ProgressRing, ProjectIcon } from '@/components/ui'
import { Onboarding } from '@/components/Onboarding'

export default async function Dashboard() {
  const [projects, activity, strategy, hub] = await Promise.all([listProjects(), allActivity(5), getStrategy(), readHub()])
  const active = projects.filter((p) => ['planejamento', 'execucao', 'revisao'].includes(p.status))
  const focus = [...active].sort((a, b) => priorityRank(b) - priorityRank(a)).slice(0, 4)
  const tasks = projects.flatMap((p) => allTasks(p).map((t) => ({ ...t, project: p })))
  const open = tasks.filter((t) => t.status !== 'done')
  const doneCount = tasks.length - open.length
  const avg = active.length ? Math.round(active.reduce((s, p) => s + projectProgress(p), 0) / active.length) : 0
  const delivered = projects.filter((p) => p.status === 'concluido').length
  const upcoming = open
    .filter((t) => t.due)
    .sort((a, b) => (a.due! < b.due! ? -1 : 1))
    .filter((t) => (daysUntil(t.due) ?? 99) <= 21)
    .slice(0, 6)
  const byStatus = PROJECT_STATUSES.map((s) => ({ s, n: projects.filter((p) => p.status === s).length })).filter((x) => x.n)
  const okr = strategy.objectives[0]
  const examples = projects.filter((p) => p.tags.includes('exemplo')).length

  return (
    <div className="col" style={{ gap: 26 }}>
      {/* Hero */}
      <section className="card hero glow-border reveal">
        <HeroConstellation projects={projects.slice(0, 8).map((p) => ({ slug: p.slug, icon: p.icon }))} />
        <div className="eyebrow">
          <Sparkles size={13} /> <Greeting />
        </div>
        <h1 className="display h1" style={{ marginTop: 14, maxWidth: 680 }}>
          Onde as ideias do grupo <span className="italic-serif grad-text">ganham forma.</span>
        </h1>
        <p className="lead" style={{ marginTop: 14, maxWidth: 560 }}>{strategy.vision}</p>
        <div className="row-wrap" style={{ marginTop: 22, gap: 10 }}>
          <Link href="/projetos" className="btn btn-primary">
            Explorar projetos <ArrowRight size={16} />
          </Link>
          <Link href="/prioridades" className="btn">
            Ver prioridades
          </Link>
          <div className="row hide-sm" style={{ marginLeft: 12, gap: 10 }}>
            <span className="avatar-stack">
              {hub.members.map((m) => (
                <Avatar key={m.id} id={m.id} />
              ))}
            </span>
            <span className="small muted">{hub.members.length === 1 ? 'Só o Claude por enquanto: chame o grupo em Equipe' : `${hub.members.length} membros, incluindo o Claude`}</span>
          </div>
        </div>
      </section>

      <Onboarding examples={examples} />

      {/* KPIs */}
      <section className="grid g4 stagger">
        <div className="card stat">
          <span className="stat-label">
            <Rocket color="var(--accent)" /> Projetos ativos
          </span>
          <span className="stat-value">{active.length}</span>
          <span className="tiny faint">de {projects.length} no hub (planejando, executando ou em revisão)</span>
        </div>
        <div className="card stat" style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ProgressRing value={avg} size={64} stroke={6} />
          <div className="col" style={{ gap: 4 }}>
            <span className="stat-label">Progresso médio</span>
            <span className="tiny faint">dos projetos ativos</span>
          </div>
        </div>
        <div className="card stat">
          <span className="stat-label">
            <Flame color="var(--accent-3)" /> Tarefas em aberto
          </span>
          <span className="stat-value">{open.length}</span>
          <span className="tiny faint">{doneCount} concluídas no total</span>
        </div>
        <div className="card stat">
          <span className="stat-label">
            <CheckCircle2 color="var(--good)" /> Projetos entregues
          </span>
          <span className="stat-value">{delivered}</span>
          <span className="tiny faint">marcados como concluídos</span>
        </div>
      </section>

      <section className="grid g-main gap-lg">
        <div className="col" style={{ gap: 26 }}>
          {/* Foco */}
          <div>
            <div className="section-head">
              <div>
                <div className="eyebrow">Foco agora</div>
                <h2 className="h2" style={{ marginTop: 4 }}>
                  O que mais importa neste momento
                </h2>
              </div>
              <Link href="/prioridades" className="btn btn-ghost btn-sm">
                Ver prioridades <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid stagger focus-grid">
              {focus.map((p) => (
                <ProjectCard key={p.slug} p={toCardData(p)} />
              ))}
              {!focus.length && (
                <div className="card empty" style={{ gridColumn: '1 / -1' }}>
                  Nenhum projeto em andamento. <Link href="/novo" className="grad-text">Comece um agora →</Link>
                </div>
              )}
            </div>
          </div>

          {/* Pipeline */}
          <div className="card card-pad">
            <div className="row between">
              <h3 className="h3">Projetos por estágio</h3>
              <span className="tiny faint">{projects.length} projeto{projects.length === 1 ? '' : 's'}</span>
            </div>
            <div style={{ display: 'flex', height: 12, borderRadius: 99, overflow: 'hidden', gap: 3, marginTop: 16 }}>
              {byStatus.map(({ s, n }) => (
                <div
                  key={s}
                  title={`${STATUS_META[s].label}: ${n}`}
                  style={{ flex: n, background: STATUS_META[s].color, borderRadius: 99, boxShadow: `0 0 16px -2px ${STATUS_META[s].color}` }}
                />
              ))}
            </div>
            <div className="row-wrap" style={{ marginTop: 14, gap: 16 }}>
              {byStatus.map(({ s, n }) => (
                <Link key={s} href={`/projetos?status=${s}`} className="row small" style={{ gap: 7 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 9, background: STATUS_META[s].color }} />
                  <span className="muted">{STATUS_META[s].label}</span>
                  <strong>{n}</strong>
                </Link>
              ))}
            </div>
          </div>

          {/* OKR do grupo */}
          {okr && (
            <div className="card card-pad">
              <div className="row between">
                <div>
                  <div className="eyebrow">Objetivo do grupo</div>
                  <h3 className="h3" style={{ marginTop: 6, fontSize: 17 }}>
                    {okr.title}
                  </h3>
                </div>
                <Link href="/estrategia" className="btn btn-ghost btn-sm">
                  Estratégia <ArrowRight size={14} />
                </Link>
              </div>
              <div className="grid g2" style={{ marginTop: 16 }}>
                {okr.key_results.map((kr) => {
                  const v = krProgress(kr.current, kr.target)
                  return (
                    <div key={kr.id} className="col" style={{ gap: 8 }}>
                      <div className="row between small">
                        <span className="text-2">{kr.title}</span>
                        <span className="mono muted">
                          {kr.current}/{kr.target} {kr.unit}
                        </span>
                      </div>
                      <Bar value={v} />
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        <aside className="col" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-head">
              <h3 className="h3 row" style={{ gap: 8 }}>
                <CalendarClock size={16} className="muted" /> Prazos próximos
              </h3>
            </div>
            <div className="card-body col" style={{ gap: 4 }}>
              {upcoming.map((t) => (
                <Link key={t.id} href={`/p/${t.project.slug}?aba=execucao`} className="task" style={{ padding: '8px 6px' }}>
                  <ProjectIcon slug={t.project.slug} icon={t.project.icon} size={26} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="small truncate" style={{ fontWeight: 550 }}>
                      {t.title}
                    </div>
                    <div className="tiny faint truncate">{t.project.title}</div>
                  </div>
                  <DueLabel due={t.due} />
                </Link>
              ))}
              {!upcoming.length && <div className="empty small">Nenhum prazo nas próximas 3 semanas.</div>}
            </div>
          </div>

          <div className="card claude-panel card-pad">
            <div className="row" style={{ gap: 10 }}>
              <ClaudeMark size={20} className="claude-mark" />
              <h3 className="h3">Peça ao Claude</h3>
            </div>
            <p className="small muted" style={{ margin: '8px 0 12px' }}>
              No Claude Code, dentro deste repositório:
            </p>
            <div className="terminal">
              <span className="p">›</span> /relatorio-hub{'\n'}
              <span className="p">›</span> /evoluir-projeto glhub{'\n'}
              <span className="p">›</span> /novo-projeto "minha ideia"
            </div>
            <Link href="/guia" className="btn btn-claude btn-sm" style={{ marginTop: 14 }}>
              Como funciona <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card">
            <div className="card-head row between">
              <h3 className="h3">Atividade recente</h3>
              <span className="tiny faint">últimas 5</span>
            </div>
            <div className="card-body">
              <ActivityFeed items={activity} showProject />
            </div>
          </div>
        </aside>
      </section>
    </div>
  )
}

function HeroConstellation({ projects }: { projects: { slug: string; icon: object }[] }) {
  // Ícones dos projetos flutuando no canto do hero — o hub como uma constelação.
  const spots = [
    [78, 18, 64],
    [90, 52, 48],
    [70, 66, 40],
    [86, 84, 34],
    [62, 34, 30],
    [95, 20, 28],
    [58, 80, 26],
    [74, 44, 22],
  ]
  return (
    <div className="hero-bg hide-sm" aria-hidden>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(600px 300px at 85% 30%, rgba(139,124,255,.18), transparent 70%), radial-gradient(400px 260px at 70% 90%, rgba(62,224,207,.1), transparent 70%)',
        }}
      />
      {projects.map((p, i) => {
        const [x, y, s] = spots[i % spots.length]
        return (
          <div
            key={p.slug}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%,-50%)',
              opacity: 0.92 - i * 0.07,
              animation: `drift ${12 + i * 2}s ease-in-out ${-i * 1.7}s infinite alternate`,
            }}
          >
            <ProjectIcon slug={p.slug} icon={p.icon} size={s} />
          </div>
        )
      })}
    </div>
  )
}
