// Camada de persistência: os arquivos em hub/ SÃO o banco de dados.
// Tudo aqui roda apenas no servidor.
import fs from 'node:fs/promises'
import path from 'node:path'
import yaml from 'js-yaml'
import type {
  Activity,
  Doc,
  DocMeta,
  FileEntry,
  HubConfig,
  KeyResult,
  Member,
  Objective,
  Phase,
  Pillar,
  Project,
  ProjectMeta,
  Risk,
  Strategy,
  Task,
} from './types'
import { LEVELS, PHASE_STATUSES, PRIORITIES, PROJECT_STATUSES, TASK_STATUSES } from './types'
import { clamp, SLUG_RE, slugify, today, uid } from './util'
import { scheduleGitSync } from './gitsync'

// Resolvido a cada chamada: em produção, instrumentation.ts aponta HUB_DIR para o clone do repositório.
// O hub é lido em tempo de execução; outputFileTracingIncludes (next.config) cuida do deploy.
export const hubDir = () => path.resolve(/*turbopackIgnore: true*/ process.env.HUB_DIR ?? path.join(process.cwd(), 'hub'))
const projectsDir = () => path.join(hubDir(), 'projects')
const trashDir = () => path.join(hubDir(), '.lixeira')

// ───────────────────────────── frontmatter ─────────────────────────────

const FM_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/

function parseFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
  const m = raw.match(FM_RE)
  if (!m) return { data: {}, body: raw }
  // CORE_SCHEMA: datas continuam strings ("2026-12-11"), sem conversão para Date.
  const data = (yaml.load(m[1], { schema: yaml.CORE_SCHEMA }) as Record<string, unknown>) ?? {}
  return { data, body: raw.slice(m[0].length).replace(/^\n+/, '') }
}

function clean<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clean) as T
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined || val === null || val === '') continue
      out[k] = clean(val)
    }
    return out as T
  }
  return v
}

function dumpFrontmatter(data: object, body: string): string {
  const y = yaml.dump(clean(data), { schema: yaml.CORE_SCHEMA, lineWidth: 110, noRefs: true, quotingType: '"' })
  return `---\n${y}---\n\n${body.trim()}\n`
}

// ───────────────────────────── normalização ─────────────────────────────

const str = (v: unknown, d = ''): string => (v === undefined || v === null ? d : String(v))
const optStr = (v: unknown): string | undefined => (v === undefined || v === null || v === '' ? undefined : String(v))
const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : [])
const num = (v: unknown, d: number) => (typeof v === 'number' && !isNaN(v) ? v : isNaN(Number(v)) || v === '' || v == null ? d : Number(v))
function oneOf<T extends string>(v: unknown, list: readonly T[], d: T): T {
  return list.includes(v as T) ? (v as T) : d
}

function normTask(t: Record<string, unknown>): Task {
  return {
    id: str(t.id) || uid('t-'),
    title: str(t.title, 'Tarefa'),
    status: oneOf(t.status, TASK_STATUSES, 'todo'),
    assignee: optStr(t.assignee),
    due: optStr(t.due),
    notes: optStr(t.notes),
  }
}

function normPhase(p: Record<string, unknown>): Phase {
  return {
    id: str(p.id) || uid('f-'),
    title: str(p.title, 'Fase'),
    status: oneOf(p.status, PHASE_STATUSES, 'pendente'),
    goal: optStr(p.goal),
    start: optStr(p.start),
    end: optStr(p.end),
    tasks: arr<Record<string, unknown>>(p.tasks).map(normTask),
  }
}

function normKR(k: Record<string, unknown>): KeyResult {
  return {
    id: str(k.id) || uid('kr-'),
    title: str(k.title, 'Resultado-chave'),
    current: num(k.current, 0),
    target: num(k.target, 100),
    unit: optStr(k.unit),
  }
}

function normObjective(o: Record<string, unknown>): Objective {
  return {
    id: str(o.id) || uid('o-'),
    title: str(o.title, 'Objetivo'),
    key_results: arr<Record<string, unknown>>(o.key_results).map(normKR),
  }
}

function normRisk(r: Record<string, unknown>): Risk {
  return {
    id: str(r.id) || uid('r-'),
    title: str(r.title, 'Risco'),
    impact: oneOf(r.impact, LEVELS, 'medio'),
    probability: oneOf(r.probability, LEVELS, 'medio'),
    mitigation: optStr(r.mitigation),
    status: r.status === 'mitigado' ? 'mitigado' : 'aberto',
  }
}

function normProject(slug: string, data: Record<string, unknown>, body: string): Project {
  const scores = (data.scores ?? {}) as Record<string, unknown>
  const icon = (data.icon ?? {}) as Record<string, unknown>
  return {
    slug,
    title: str(data.title, slug),
    tagline: str(data.tagline),
    status: oneOf(data.status, PROJECT_STATUSES, 'ideia'),
    priority: oneOf(data.priority, PRIORITIES, 'P2'),
    scores: {
      impacto: clamp(num(scores.impacto, 3), 1, 5),
      esforco: clamp(num(scores.esforco, 3), 1, 5),
      confianca: clamp(num(scores.confianca, 3), 1, 5),
    },
    owner: optStr(data.owner),
    members: arr<unknown>(data.members).map(String),
    tags: arr<unknown>(data.tags).map(String),
    pillar: optStr(data.pillar),
    icon: {
      seed: optStr(icon.seed),
      hue: icon.hue === undefined ? undefined : num(icon.hue, 0),
      glyph: optStr(icon.glyph),
      emoji: optStr(icon.emoji),
    },
    created: str(data.created, today()),
    updated: str(data.updated, today()),
    start: optStr(data.start),
    due: optStr(data.due),
    links: arr<Record<string, unknown>>(data.links).map((l) => ({ label: str(l.label, str(l.url)), url: str(l.url) })),
    objectives: arr<Record<string, unknown>>(data.objectives).map(normObjective),
    risks: arr<Record<string, unknown>>(data.risks).map(normRisk),
    phases: arr<Record<string, unknown>>(data.phases).map(normPhase),
    body,
  }
}

/** Ordem estável das chaves no arquivo — legível para humanos e para o Claude. */
function serializeProject(p: Project): string {
  const meta: ProjectMeta = {
    title: p.title,
    tagline: p.tagline,
    status: p.status,
    priority: p.priority,
    scores: p.scores,
    owner: p.owner,
    members: p.members,
    tags: p.tags,
    pillar: p.pillar,
    icon: p.icon,
    created: p.created,
    updated: p.updated,
    start: p.start,
    due: p.due,
    links: p.links,
    objectives: p.objectives,
    risks: p.risks,
    phases: p.phases,
  }
  return dumpFrontmatter(meta, p.body)
}

// ───────────────────────────── utilidades de fs ─────────────────────────────

function assertSlug(slug: string) {
  if (!SLUG_RE.test(slug)) throw new Error(`Slug inválido: ${slug}`)
}

async function exists(p: string) {
  try {
    await fs.access(p)
    return true
  } catch {
    return false
  }
}

async function readText(p: string): Promise<string | null> {
  try {
    return await fs.readFile(p, 'utf8')
  } catch {
    return null
  }
}

async function writeAtomic(p: string, content: string | Buffer) {
  await fs.mkdir(path.dirname(p), { recursive: true })
  const tmp = `${p}.${process.pid}.${Date.now()}.tmp`
  await fs.writeFile(tmp, content)
  await fs.rename(tmp, p)
}

// Fila de escrita por projeto: evita condições de corrida dentro do mesmo servidor.
const locks = new Map<string, Promise<unknown>>()
async function withLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve()
  const next = prev.then(fn, fn)
  locks.set(key, next.catch(() => {}))
  return next
}

export const projectDir = (slug: string) => {
  assertSlug(slug)
  return path.join(projectsDir(), slug)
}

// ───────────────────────────── hub ─────────────────────────────

const DEFAULT_HUB: HubConfig = {
  name: 'GLHUB',
  tagline: 'Hub de criações e projetos compartilhados',
  members: [{ id: 'claude', name: 'Claude', role: 'IA colaboradora', color: '#d97757', ai: true }],
}

export async function readHub(): Promise<HubConfig> {
  const raw = await readText(path.join(hubDir(), 'hub.yml'))
  if (!raw) return DEFAULT_HUB
  const data = (yaml.load(raw, { schema: yaml.CORE_SCHEMA }) ?? {}) as Record<string, unknown>
  const members = arr<Record<string, unknown>>(data.members).map(
    (m): Member => ({
      id: str(m.id) || slugify(str(m.name)),
      name: str(m.name, str(m.id)),
      role: optStr(m.role),
      color: optStr(m.color),
      emoji: optStr(m.emoji),
      ai: m.ai === true || m.ai === 'true' ? true : undefined,
    }),
  )
  if (!members.some((m) => m.id === 'claude')) members.push(DEFAULT_HUB.members[0])
  return { name: str(data.name, DEFAULT_HUB.name), tagline: str(data.tagline, DEFAULT_HUB.tagline), members }
}

export async function writeHub(cfg: HubConfig) {
  const header =
    '# Configuração do hub. Editável pela interface (Equipe) ou diretamente.\n' +
    '# members[].id é usado como referência em owner/members/assignee dos projetos.\n'
  await writeAtomic(
    path.join(hubDir(), 'hub.yml'),
    header + yaml.dump(clean(cfg), { schema: yaml.CORE_SCHEMA, lineWidth: 110, quotingType: '"' }),
  )
  scheduleGitSync('equipe atualizada')
}

// ───────────────────────────── projetos ─────────────────────────────

export async function listProjectSlugs(): Promise<string[]> {
  try {
    const entries = await fs.readdir(projectsDir(), { withFileTypes: true })
    return entries.filter((e) => e.isDirectory() && SLUG_RE.test(e.name)).map((e) => e.name)
  } catch {
    return []
  }
}

export async function getProject(slug: string): Promise<Project | null> {
  if (!SLUG_RE.test(slug)) return null
  const raw = await readText(path.join(projectsDir(), slug, 'project.md'))
  if (raw === null) return null
  const { data, body } = parseFrontmatter(raw)
  return normProject(slug, data, body)
}

export async function listProjects(): Promise<Project[]> {
  const slugs = await listProjectSlugs()
  const all = await Promise.all(slugs.map(getProject))
  return all.filter((p): p is Project => !!p).sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title))
}

async function writeProject(p: Project) {
  await writeAtomic(path.join(projectDir(p.slug), 'project.md'), serializeProject(p))
}

/** Lê, aplica a mutação e grava — tudo sob trava. Retorna o projeto atualizado. */
export async function mutateProject(slug: string, fn: (p: Project) => void | Promise<void>): Promise<Project> {
  return withLock(slug, async () => {
    const p = await getProject(slug)
    if (!p) throw new Error(`Projeto não encontrado: ${slug}`)
    await fn(p)
    p.updated = today()
    await writeProject(p)
    return p
  })
}

export async function uniqueSlug(base: string): Promise<string> {
  const root = slugify(base) || 'projeto'
  let slug = root
  let i = 2
  while (await exists(path.join(projectsDir(), slug))) slug = `${root}-${i++}`
  return slug
}

export async function createProject(input: Partial<Project> & { title: string }, author: string): Promise<Project> {
  const slug = await uniqueSlug(input.slug || input.title)
  const p = normProject(slug, {}, '')
  Object.assign(p, {
    ...input,
    slug,
    created: today(),
    updated: today(),
    members: input.members?.length ? input.members : author ? [author] : [],
    owner: input.owner ?? author,
  })
  if (!p.body) {
    p.body = [
      '## Visão',
      '',
      'Qual é a ideia, em uma ou duas frases inspiradoras?',
      '',
      '## Problema',
      '',
      'Que dor, oportunidade ou desejo este projeto resolve? Para quem?',
      '',
      '## Proposta',
      '',
      'Como vamos resolver. O que torna isso especial.',
      '',
      '## Sucesso significa…',
      '',
      '- Resultado concreto 1',
      '- Resultado concreto 2',
    ].join('\n')
  }
  await writeProject(p)
  await writeAtomic(
    path.join(projectDir(slug), 'CLAUDE.md'),
    `# Memória do projeto: ${p.title}\n\n` +
      '> Este arquivo é a memória de trabalho do Claude para este projeto. O Claude Code o carrega\n' +
      '> automaticamente ao trabalhar nesta pasta. Mantenha-o curto, atual e objetivo.\n\n' +
      '## Contexto\n\n- Projeto criado em ' + today() + '.\n\n' +
      '## Decisões\n\n- (nenhuma ainda)\n\n' +
      '## Próximos passos sugeridos\n\n- Detalhar visão e problema\n- Quebrar em fases com `/planejar-projeto`\n',
  )
  await appendActivity(slug, { author, type: 'create', text: `criou o projeto **${p.title}**` })
  return p
}

export async function archiveProject(slug: string, author: string) {
  const dir = projectDir(slug)
  await fs.mkdir(trashDir(), { recursive: true })
  await fs.rename(dir, path.join(trashDir(), `${slug}-${Date.now()}`))
  scheduleGitSync(`projeto ${slug} removido por ${author}`)
}

// ───────────────────────────── memória do Claude ─────────────────────────────

export async function getMemory(slug: string): Promise<string> {
  return (await readText(path.join(projectDir(slug), 'CLAUDE.md'))) ?? ''
}

export async function saveMemory(slug: string, content: string) {
  await writeAtomic(path.join(projectDir(slug), 'CLAUDE.md'), content.trim() + '\n')
}

// ───────────────────────────── documentos ─────────────────────────────

export async function listDocs(slug: string): Promise<DocMeta[]> {
  const dir = path.join(projectDir(slug), 'docs')
  let names: string[] = []
  try {
    names = (await fs.readdir(dir)).filter((n) => n.endsWith('.md'))
  } catch {
    return []
  }
  const docs = await Promise.all(names.map((n) => getDoc(slug, n.slice(0, -3))))
  return docs
    .filter((d): d is Doc => !!d)
    .map(({ content, ...meta }) => ({ ...meta, summary: meta.summary ?? summarize(content) }))
    .sort((a, b) => b.updated.localeCompare(a.updated))
}

function summarize(md: string): string {
  const line = md
    .split('\n')
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith('#') && !l.startsWith('```') && !l.startsWith('|'))
  return (line ?? '').replace(/[*_`>#\[\]]/g, '').slice(0, 160)
}

export async function getDoc(slug: string, doc: string): Promise<Doc | null> {
  if (!SLUG_RE.test(doc)) return null
  const raw = await readText(path.join(projectDir(slug), 'docs', `${doc}.md`))
  if (raw === null) return null
  const { data, body } = parseFrontmatter(raw)
  return {
    slug: doc,
    title: str(data.title, doc),
    updated: str(data.updated, today()),
    author: optStr(data.author),
    summary: optStr(data.summary),
    content: body,
  }
}

export async function saveDoc(slug: string, input: { slug?: string; title: string; content: string }, author: string) {
  const docSlug = input.slug && SLUG_RE.test(input.slug) ? input.slug : await uniqueDocSlug(slug, input.title)
  const prev = await getDoc(slug, docSlug)
  await writeAtomic(
    path.join(projectDir(slug), 'docs', `${docSlug}.md`),
    dumpFrontmatter({ title: input.title, updated: today(), author: prev?.author ?? author }, input.content),
  )
  return docSlug
}

async function uniqueDocSlug(slug: string, title: string) {
  const root = slugify(title) || 'documento'
  let s = root
  let i = 2
  while (await exists(path.join(projectDir(slug), 'docs', `${s}.md`))) s = `${root}-${i++}`
  return s
}

export async function deleteDoc(slug: string, doc: string) {
  if (!SLUG_RE.test(doc)) throw new Error('Documento inválido')
  await fs.rm(path.join(projectDir(slug), 'docs', `${doc}.md`), { force: true })
}

// ───────────────────────────── arquivos ─────────────────────────────

export function safeFileName(name: string): string {
  const base = path.basename(name).normalize('NFD').replace(/[̀-ͯ]/g, '')
  const cleaned = base.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[.-]+/, '').slice(0, 120)
  return cleaned || `arquivo-${Date.now()}`
}

export async function listFiles(slug: string): Promise<FileEntry[]> {
  const dir = path.join(projectDir(slug), 'files')
  try {
    const names = await fs.readdir(dir)
    const entries = await Promise.all(
      names
        .filter((n) => !n.startsWith('.'))
        .map(async (name) => {
          const st = await fs.stat(path.join(dir, name))
          return { name, size: st.size, updated: st.mtime.toISOString() }
        }),
    )
    return entries.sort((a, b) => b.updated.localeCompare(a.updated))
  } catch {
    return []
  }
}

export function filePath(slug: string, name: string): string {
  const safe = path.basename(name)
  if (safe !== name || name.startsWith('.')) throw new Error('Nome de arquivo inválido')
  return path.join(projectDir(slug), 'files', safe)
}

export async function saveFile(slug: string, name: string, data: Buffer): Promise<string> {
  let fname = safeFileName(name)
  const ext = path.extname(fname)
  const stem = fname.slice(0, fname.length - ext.length)
  let i = 2
  while (await exists(filePath(slug, fname))) fname = `${stem}-${i++}${ext}`
  await writeAtomic(filePath(slug, fname), data)
  return fname
}

export async function deleteFile(slug: string, name: string) {
  await fs.rm(filePath(slug, name), { force: true })
}

// ───────────────────────────── atividade ─────────────────────────────

export async function appendActivity(slug: string, entry: Omit<Activity, 'id' | 'ts'> & { ts?: string }) {
  const full: Activity = { id: uid('a-'), ts: entry.ts ?? new Date().toISOString(), ...entry }
  delete full.project
  await fs.mkdir(projectDir(slug), { recursive: true })
  await fs.appendFile(path.join(projectDir(slug), 'activity.jsonl'), JSON.stringify(full) + '\n')
  scheduleGitSync(`${entry.author}: ${entry.text.replace(/\*\*/g, '')}`.slice(0, 72))
  return full
}

export async function readActivity(slug: string, limit = 200): Promise<Activity[]> {
  const raw = await readText(path.join(projectDir(slug), 'activity.jsonl'))
  if (!raw) return []
  const out: Activity[] = []
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue
    try {
      const a = JSON.parse(line) as Activity
      if (a && a.ts && a.text) out.push({ ...a, project: slug })
    } catch {
      /* linha corrompida (ex.: conflito de merge) — ignorar */
    }
  }
  return out.sort((a, b) => b.ts.localeCompare(a.ts)).slice(0, limit)
}

export async function allActivity(limit = 40): Promise<Activity[]> {
  const slugs = await listProjectSlugs()
  const lists = await Promise.all(slugs.map((s) => readActivity(s, limit)))
  return lists
    .flat()
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, limit)
}

// ───────────────────────────── estratégia ─────────────────────────────

export async function getStrategy(): Promise<Strategy> {
  const raw = (await readText(path.join(hubDir(), 'strategy.md'))) ?? ''
  const { data, body } = parseFrontmatter(raw)
  return {
    vision: str(data.vision, 'Defina a visão do grupo: aonde queremos chegar juntos?'),
    mission: optStr(data.mission),
    pillars: arr<Record<string, unknown>>(data.pillars).map(
      (p): Pillar => ({
        id: str(p.id) || slugify(str(p.title)) || uid('pl-'),
        title: str(p.title, 'Pilar'),
        description: optStr(p.description),
        color: optStr(p.color),
      }),
    ),
    objectives: arr<Record<string, unknown>>(data.objectives).map(normObjective),
    principles: arr<unknown>(data.principles).map(String),
    body,
  }
}

export async function saveStrategy(s: Strategy) {
  const { body, ...meta } = s
  await writeAtomic(path.join(hubDir(), 'strategy.md'), dumpFrontmatter(meta, body))
  scheduleGitSync('estratégia atualizada')
}
