'use server'
// Todas as mutações do hub. Cada ação grava nos arquivos de hub/ e registra uma atividade.
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import * as store from '@/lib/store'
import { canEdit, currentMemberId, MEMBER_COOKIE, PASS_COOKIE, passHash } from '@/lib/session'
import type { Member, Objective, Phase, Project, Risk, Strategy, Task } from '@/lib/types'
import { PHASE_META, PRIORITY_META, slugify, STATUS_META, TASK_META, uid } from '@/lib/util'

export type Result<T = unknown> = { ok: true; data?: T } | { ok: false; error: string }

async function guard(): Promise<string> {
  if (!(await canEdit())) throw new Error('Edição bloqueada: informe a senha do hub em /entrar.')
  return (await currentMemberId()) ?? 'anonimo'
}

async function act<T>(fn: (author: string) => Promise<T>): Promise<Result<T>> {
  try {
    const author = await guard()
    const data = await fn(author)
    revalidatePath('/', 'layout')
    return { ok: true, data }
  } catch (e) {
    console.error('[glhub]', e)
    return { ok: false, error: (e as Error).message || 'Erro inesperado' }
  }
}

const COOKIE_OPTS = { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' as const, httpOnly: false }

// ───────────────────────────── identidade ─────────────────────────────

export async function setIdentity(memberId: string): Promise<Result> {
  const hub = await store.readHub()
  if (!hub.members.some((m) => m.id === memberId)) return { ok: false, error: 'Membro desconhecido' }
  const jar = await cookies()
  jar.set(MEMBER_COOKIE, memberId, COOKIE_OPTS)
  revalidatePath('/', 'layout')
  return { ok: true }
}

export async function unlock(pass: string): Promise<Result> {
  const expected = process.env.HUB_PASSCODE
  if (!expected) return { ok: true }
  if (pass !== expected) return { ok: false, error: 'Senha incorreta' }
  const jar = await cookies()
  jar.set(PASS_COOKIE, passHash(expected), { ...COOKIE_OPTS, httpOnly: true })
  revalidatePath('/', 'layout')
  return { ok: true }
}

// ───────────────────────────── projetos ─────────────────────────────

export async function createProjectAction(input: {
  title: string
  tagline?: string
  status?: Project['status']
  priority?: Project['priority']
  tags?: string[]
  emoji?: string
  pillar?: string
  due?: string
  body?: string
}): Promise<Result<string>> {
  return act(async (author) => {
    if (!input.title?.trim()) throw new Error('Dê um nome ao projeto')
    const p = await store.createProject(
      {
        title: input.title.trim(),
        tagline: input.tagline?.trim() ?? '',
        status: input.status ?? 'ideia',
        priority: input.priority ?? 'P2',
        tags: input.tags ?? [],
        pillar: input.pillar || undefined,
        due: input.due || undefined,
        icon: input.emoji ? { emoji: input.emoji } : {},
        body: input.body ?? '',
      },
      author,
    )
    return p.slug
  })
}

type MetaPatch = Partial<
  Pick<Project, 'title' | 'tagline' | 'status' | 'priority' | 'scores' | 'owner' | 'members' | 'tags' | 'pillar' | 'icon' | 'start' | 'due' | 'links'>
>

export async function updateProject(slug: string, patch: MetaPatch): Promise<Result> {
  return act(async (author) => {
    const before = await store.getProject(slug)
    if (!before) throw new Error('Projeto não encontrado')
    await store.mutateProject(slug, (p) => {
      Object.assign(p, patch)
      if (patch.scores) p.scores = { ...before.scores, ...patch.scores }
    })
    const notes: string[] = []
    if (patch.status && patch.status !== before.status)
      notes.push(`mudou o status para **${STATUS_META[patch.status].label}**`)
    if (patch.priority && patch.priority !== before.priority)
      notes.push(`definiu prioridade **${patch.priority} · ${PRIORITY_META[patch.priority].label}**`)
    if (patch.title && patch.title !== before.title) notes.push(`renomeou para **${patch.title}**`)
    if (patch.scores) notes.push('ajustou impacto/esforço')
    const quiet = Object.keys(patch).every((k) => ['icon', 'links', 'tags', 'members', 'owner', 'start', 'due', 'tagline', 'pillar'].includes(k))
    if (notes.length || !quiet)
      await store.appendActivity(slug, {
        author,
        type: patch.status ? 'status' : 'update',
        text: notes.length ? notes.join(' · ') : 'atualizou os detalhes do projeto',
      })
  })
}

export async function saveBody(slug: string, body: string): Promise<Result> {
  return act(async (author) => {
    await store.mutateProject(slug, (p) => {
      p.body = body
    })
    await store.appendActivity(slug, { author, type: 'update', text: 'editou a descrição do projeto' })
  })
}

export async function archiveProjectAction(slug: string): Promise<Result> {
  return act(async (author) => {
    await store.archiveProject(slug, author)
  })
}

// ───────────────────────────── fases ─────────────────────────────

function findPhase(p: Project, id: string): Phase {
  const ph = p.phases.find((x) => x.id === id)
  if (!ph) throw new Error('Fase não encontrada')
  return ph
}

export async function addPhase(slug: string, title: string, goal?: string): Promise<Result> {
  return act(async (author) => {
    await store.mutateProject(slug, (p) => {
      p.phases.push({ id: uid('f-'), title: title.trim() || 'Nova fase', status: 'pendente', goal, tasks: [] })
    })
    await store.appendActivity(slug, { author, type: 'phase', text: `adicionou a fase **${title}**` })
  })
}

export async function updatePhase(slug: string, phaseId: string, patch: Partial<Omit<Phase, 'id' | 'tasks'>>): Promise<Result> {
  return act(async (author) => {
    let title = ''
    let statusChanged = false
    await store.mutateProject(slug, (p) => {
      const ph = findPhase(p, phaseId)
      statusChanged = !!patch.status && patch.status !== ph.status
      Object.assign(ph, patch)
      title = ph.title
    })
    if (statusChanged && patch.status)
      await store.appendActivity(slug, {
        author,
        type: 'phase',
        text: `marcou a fase **${title}** como ${PHASE_META[patch.status].label.toLowerCase()}`,
      })
  })
}

export async function deletePhase(slug: string, phaseId: string): Promise<Result> {
  return act(async (author) => {
    let title = ''
    await store.mutateProject(slug, (p) => {
      title = findPhase(p, phaseId).title
      p.phases = p.phases.filter((x) => x.id !== phaseId)
    })
    await store.appendActivity(slug, { author, type: 'phase', text: `removeu a fase **${title}**` })
  })
}

export async function movePhase(slug: string, phaseId: string, dir: -1 | 1): Promise<Result> {
  return act(async () => {
    await store.mutateProject(slug, (p) => {
      const i = p.phases.findIndex((x) => x.id === phaseId)
      const j = i + dir
      if (i < 0 || j < 0 || j >= p.phases.length) return
      ;[p.phases[i], p.phases[j]] = [p.phases[j], p.phases[i]]
    })
  })
}

// ───────────────────────────── tarefas ─────────────────────────────

/** Mantém o status da fase coerente com suas tarefas. */
function syncPhaseStatus(ph: Phase) {
  if (!ph.tasks.length) return
  const allDone = ph.tasks.every((t) => t.status === 'done')
  const anyStarted = ph.tasks.some((t) => t.status !== 'todo')
  if (allDone) ph.status = 'concluida'
  else if (anyStarted || ph.status === 'concluida') ph.status = 'em-andamento'
}

export async function addTask(slug: string, phaseId: string, title: string, extra: Partial<Task> = {}): Promise<Result> {
  return act(async (author) => {
    if (!title.trim()) throw new Error('Tarefa sem título')
    await store.mutateProject(slug, (p) => {
      const ph = findPhase(p, phaseId)
      ph.tasks.push({ id: uid('t-'), title: title.trim(), status: 'todo', ...extra })
      syncPhaseStatus(ph)
    })
    await store.appendActivity(slug, { author, type: 'task', text: `criou a tarefa **${title.trim()}**` })
  })
}

export async function updateTask(
  slug: string,
  taskId: string,
  patch: Partial<Omit<Task, 'id'>> & { phaseId?: string },
): Promise<Result> {
  return act(async (author) => {
    let msg = ''
    await store.mutateProject(slug, (p) => {
      const from = p.phases.find((ph) => ph.tasks.some((t) => t.id === taskId))
      if (!from) throw new Error('Tarefa não encontrada')
      const idx = from.tasks.findIndex((t) => t.id === taskId)
      const task = from.tasks[idx]
      const { phaseId, ...rest } = patch
      const prevStatus = task.status
      Object.assign(task, rest)
      if (rest.assignee === '') delete task.assignee
      if (rest.due === '') delete task.due
      if (rest.notes === '') delete task.notes
      if (phaseId && phaseId !== from.id) {
        const to = findPhase(p, phaseId)
        from.tasks.splice(idx, 1)
        to.tasks.push(task)
        syncPhaseStatus(to)
        msg = `moveu **${task.title}** para a fase ${to.title}`
      }
      syncPhaseStatus(from)
      if (rest.status && rest.status !== prevStatus)
        msg = rest.status === 'done' ? `concluiu **${task.title}** ✓` : `moveu **${task.title}** para ${TASK_META[rest.status].label}`
    })
    if (msg) await store.appendActivity(slug, { author, type: 'task', text: msg })
  })
}

export async function deleteTask(slug: string, taskId: string): Promise<Result> {
  return act(async (author) => {
    let title = ''
    await store.mutateProject(slug, (p) => {
      for (const ph of p.phases) {
        const t = ph.tasks.find((x) => x.id === taskId)
        if (t) {
          title = t.title
          ph.tasks = ph.tasks.filter((x) => x.id !== taskId)
          syncPhaseStatus(ph)
        }
      }
    })
    if (title) await store.appendActivity(slug, { author, type: 'task', text: `removeu a tarefa **${title}**` })
  })
}

// ───────────────────────────── OKRs e riscos ─────────────────────────────

export async function saveObjectives(slug: string, objectives: Objective[]): Promise<Result> {
  return act(async (author) => {
    await store.mutateProject(slug, (p) => {
      p.objectives = objectives
    })
    await store.appendActivity(slug, { author, type: 'update', text: 'atualizou objetivos e resultados-chave' })
  })
}

export async function saveRisks(slug: string, risks: Risk[]): Promise<Result> {
  return act(async (author) => {
    await store.mutateProject(slug, (p) => {
      p.risks = risks
    })
    await store.appendActivity(slug, { author, type: 'update', text: 'atualizou o mapa de riscos' })
  })
}

// ───────────────────────────── documentos e arquivos ─────────────────────────────

export async function saveDocAction(slug: string, input: { slug?: string; title: string; content: string }): Promise<Result<string>> {
  return act(async (author) => {
    if (!input.title.trim()) throw new Error('Dê um título ao documento')
    const isNew = !input.slug
    const docSlug = await store.saveDoc(slug, { ...input, title: input.title.trim() }, author)
    await store.appendActivity(slug, {
      author,
      type: 'doc',
      text: `${isNew ? 'criou' : 'editou'} o documento **${input.title.trim()}**`,
    })
    return docSlug
  })
}

export async function deleteDocAction(slug: string, doc: string): Promise<Result> {
  return act(async (author) => {
    const d = await store.getDoc(slug, doc)
    await store.deleteDoc(slug, doc)
    await store.appendActivity(slug, { author, type: 'doc', text: `removeu o documento **${d?.title ?? doc}**` })
  })
}

export async function uploadFiles(slug: string, form: FormData): Promise<Result<string[]>> {
  return act(async (author) => {
    const files = form.getAll('files').filter((f): f is File => typeof f === 'object' && 'arrayBuffer' in f)
    if (!files.length) throw new Error('Nenhum arquivo enviado')
    const names: string[] = []
    for (const f of files) {
      if (f.size > 20 * 1024 * 1024) throw new Error(`${f.name} passa de 20 MB`)
      names.push(await store.saveFile(slug, f.name, Buffer.from(await f.arrayBuffer())))
    }
    await store.appendActivity(slug, {
      author,
      type: 'file',
      text: `anexou ${names.length > 1 ? `${names.length} arquivos` : `**${names[0]}**`}`,
    })
    return names
  })
}

export async function deleteFileAction(slug: string, name: string): Promise<Result> {
  return act(async (author) => {
    await store.deleteFile(slug, name)
    await store.appendActivity(slug, { author, type: 'file', text: `removeu o anexo **${name}**` })
  })
}

// ───────────────────────────── conversa e memória ─────────────────────────────

export async function addComment(slug: string, text: string): Promise<Result> {
  return act(async (author) => {
    if (!text.trim()) throw new Error('Comentário vazio')
    await store.appendActivity(slug, { author, type: 'comment', text: text.trim().slice(0, 4000) })
  })
}

export async function saveMemoryAction(slug: string, content: string): Promise<Result> {
  return act(async (author) => {
    await store.saveMemory(slug, content)
    await store.appendActivity(slug, { author, type: 'memory', text: 'atualizou a memória do Claude' })
  })
}

// ───────────────────────────── estratégia e equipe ─────────────────────────────

export async function saveStrategyAction(s: Strategy): Promise<Result> {
  return act(async () => {
    s.pillars = s.pillars.map((p) => ({ ...p, id: p.id || slugify(p.title) || uid('pl-') }))
    await store.saveStrategy(s)
  })
}

export async function saveMembers(members: Member[]): Promise<Result> {
  return act(async () => {
    const hub = await store.readHub()
    const seen = new Set<string>()
    const clean = members
      .filter((m) => m.name.trim())
      .map((m) => ({ ...m, id: m.id || slugify(m.name) || uid('m-') }))
      .filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)))
    if (!clean.some((m) => m.id === 'claude'))
      clean.push(hub.members.find((m) => m.id === 'claude') ?? { id: 'claude', name: 'Claude', ai: true, color: '#d97757' })
    await store.writeHub({ ...hub, members: clean })
  })
}

export async function saveHubInfo(name: string, tagline: string): Promise<Result> {
  return act(async () => {
    const hub = await store.readHub()
    await store.writeHub({ ...hub, name: name.trim() || hub.name, tagline: tagline.trim() })
  })
}
