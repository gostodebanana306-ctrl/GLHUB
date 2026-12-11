// Métricas calculadas a partir dos arquivos — nunca armazenadas, sempre derivadas.
import type { Phase, Project, Task } from './types'
import { daysUntil, LEVEL_META, PRIORITY_META } from './util'

export function allTasks(p: Pick<Project, 'phases'>): (Task & { phaseId: string; phaseTitle: string })[] {
  return p.phases.flatMap((ph) => ph.tasks.map((t) => ({ ...t, phaseId: ph.id, phaseTitle: ph.title })))
}

const TASK_WEIGHT = { todo: 0, doing: 0.4, review: 0.8, done: 1 } as const

export function phaseProgress(ph: Phase): number {
  if (ph.status === 'concluida') return 100
  if (!ph.tasks.length) return ph.status === 'em-andamento' ? 10 : 0
  const sum = ph.tasks.reduce((s, t) => s + TASK_WEIGHT[t.status], 0)
  return Math.round((sum / ph.tasks.length) * 100)
}

export function projectProgress(p: Project): number {
  if (p.status === 'concluido') return 100
  if (!p.phases.length) return 0
  // Cada fase pesa pelo número de tarefas (mínimo 1).
  let total = 0
  let done = 0
  for (const ph of p.phases) {
    const w = Math.max(1, ph.tasks.length)
    total += w
    done += (phaseProgress(ph) / 100) * w
  }
  return Math.round((done / total) * 100)
}

export function taskCounts(p: Project) {
  const tasks = allTasks(p)
  const c = { total: tasks.length, todo: 0, doing: 0, review: 0, done: 0, late: 0 }
  for (const t of tasks) {
    c[t.status]++
    const d = daysUntil(t.due)
    if (t.status !== 'done' && d !== null && d < 0) c.late++
  }
  return c
}

/** ICE: Impacto × Confiança × Facilidade (facilidade = 6 − esforço). 1 a 125. */
export function iceScore(p: Project): number {
  const { impacto, esforco, confianca } = p.scores
  return impacto * confianca * (6 - esforco)
}

export type Health = 'otimo' | 'atencao' | 'risco' | 'neutro'

export function projectHealth(p: Project): { level: Health; label: string; reasons: string[] } {
  if (p.status === 'concluido') return { level: 'otimo', label: 'Entregue', reasons: [] }
  if (p.status === 'ideia' || p.status === 'pausado') return { level: 'neutro', label: '—', reasons: [] }
  const reasons: string[] = []
  const c = taskCounts(p)
  if (c.late) reasons.push(`${c.late} tarefa(s) atrasada(s)`)
  const hot = p.risks.filter(
    (r) => r.status === 'aberto' && LEVEL_META[r.impact].value * LEVEL_META[r.probability].value >= 6,
  )
  if (hot.length) reasons.push(`${hot.length} risco(s) crítico(s) aberto(s)`)
  const due = daysUntil(p.due)
  const progress = projectProgress(p)
  if (due !== null && due < 0) reasons.push('prazo final vencido')
  else if (due !== null && due <= 14 && progress < 70) reasons.push('prazo próximo com progresso baixo')
  if (reasons.length >= 2 || (due !== null && due < 0)) return { level: 'risco', label: 'Em risco', reasons }
  if (reasons.length === 1) return { level: 'atencao', label: 'Atenção', reasons }
  return { level: 'otimo', label: 'Saudável', reasons }
}

export function krProgress(current: number, target: number): number {
  if (!target) return 0
  return Math.max(0, Math.min(100, Math.round((current / target) * 100)))
}

export function priorityRank(p: Project): number {
  // Ordenação de foco: prioridade declarada primeiro, depois ICE.
  return PRIORITY_META[p.priority].weight * 1000 + iceScore(p)
}

export function currentPhase(p: Project): Phase | undefined {
  return p.phases.find((ph) => ph.status === 'em-andamento') ?? p.phases.find((ph) => ph.status === 'pendente')
}

export interface CardData {
  slug: string
  title: string
  tagline: string
  status: Project['status']
  priority: Project['priority']
  icon: Project['icon']
  tags: string[]
  members: string[]
  owner?: string
  pillar?: string
  due?: string
  updated: string
  progress: number
  ice: number
  scores: Project['scores']
  health: ReturnType<typeof projectHealth>
  phase?: string
  phasesDone: number
  phasesTotal: number
  tasks: ReturnType<typeof taskCounts>
}

export function toCardData(p: Project): CardData {
  const done = p.phases.filter((ph) => ph.status === 'concluida').length
  return {
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    status: p.status,
    priority: p.priority,
    icon: p.icon,
    tags: p.tags,
    members: p.members,
    owner: p.owner,
    pillar: p.pillar,
    due: p.due,
    updated: p.updated,
    progress: projectProgress(p),
    ice: iceScore(p),
    scores: p.scores,
    health: projectHealth(p),
    phase: currentPhase(p)?.title,
    phasesDone: done,
    phasesTotal: p.phases.length,
    tasks: taskCounts(p),
  }
}
