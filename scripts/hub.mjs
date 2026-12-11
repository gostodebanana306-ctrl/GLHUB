#!/usr/bin/env node
// CLI do GLHUB — usado pelo grupo e pelo Claude para inspecionar, validar e registrar atividade.
//
//   npm run hub -- status              panorama de todos os projetos (+ pedidos pendentes ao @claude)
//   npm run hub -- check               valida todos os arquivos do hub (sai com código 1 se houver erro)
//   npm run hub -- show <slug>         detalhes completos de um projeto, com ids
//   npm run hub -- log <slug> <autor> "<texto>" [tipo]   registra uma atividade (tipo padrão: claude)
//   npm run hub -- new "<título>" [autor]                cria um projeto a partir do modelo
//   npm run hub -- id [prefixo]        gera um id único (ex.: t-, f-, o-, kr-, r-)

import fs from 'node:fs'
import path from 'node:path'
import yaml from 'js-yaml'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const HUB = process.env.HUB_DIR ? path.resolve(process.env.HUB_DIR) : path.join(ROOT, 'hub')
const PROJECTS = path.join(HUB, 'projects')

const STATUSES = ['ideia', 'planejamento', 'execucao', 'revisao', 'pausado', 'concluido']
const PRIORITIES = ['P0', 'P1', 'P2', 'P3']
const TASK = ['todo', 'doing', 'review', 'done']
const PHASE = ['pendente', 'em-andamento', 'concluida']
const LEVELS = ['baixo', 'medio', 'alto']
const DATE = /^\d{4}-\d{2}-\d{2}$/
const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/

const tty = process.stdout.isTTY && !process.env.NO_COLOR
const paint = (code) => (s) => (tty ? `\x1b[${code}m${s}\x1b[0m` : String(s))
const c = {
  dim: paint(2),
  bold: paint(1),
  red: paint(31),
  green: paint(32),
  yellow: paint(33),
  cyan: paint(36),
}

const today = () => new Date().toISOString().slice(0, 10)
const uid = (p = '') => `${p}${Date.now().toString(36).slice(-3)}${Math.random().toString(36).slice(2, 7)}`
const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)

function parseFM(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { data: {}, body: raw, error: 'frontmatter ausente (o arquivo deve começar com ---)' }
  try {
    return { data: yaml.load(m[1], { schema: yaml.CORE_SCHEMA }) ?? {}, body: raw.slice(m[0].length) }
  } catch (e) {
    return { data: {}, body: '', error: `YAML inválido: ${e.message.split('\n')[0]}` }
  }
}

function readHub() {
  const f = path.join(HUB, 'hub.yml')
  if (!fs.existsSync(f)) return { name: 'GLHUB', members: [{ id: 'claude', name: 'Claude' }] }
  const d = yaml.load(fs.readFileSync(f, 'utf8'), { schema: yaml.CORE_SCHEMA }) ?? {}
  const members = d.members ?? []
  if (!members.some((m) => m.id === 'claude')) members.push({ id: 'claude', name: 'Claude' })
  return { ...d, members }
}

function readStrategy() {
  const f = path.join(HUB, 'strategy.md')
  return fs.existsSync(f) ? parseFM(fs.readFileSync(f, 'utf8')).data : {}
}

function slugs() {
  if (!fs.existsSync(PROJECTS)) return []
  return fs.readdirSync(PROJECTS).filter((n) => SLUG.test(n) && fs.statSync(path.join(PROJECTS, n)).isDirectory())
}

function load(slug) {
  const f = path.join(PROJECTS, slug, 'project.md')
  if (!fs.existsSync(f)) return null
  const { data, body, error } = parseFM(fs.readFileSync(f, 'utf8'))
  return { slug, ...data, phases: data.phases ?? [], risks: data.risks ?? [], objectives: data.objectives ?? [], body, _error: error }
}

function activity(slug) {
  const f = path.join(PROJECTS, slug, 'activity.jsonl')
  if (!fs.existsSync(f)) return []
  return fs
    .readFileSync(f, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l)
      } catch {
        return null
      }
    })
    .filter(Boolean)
    .sort((a, b) => a.ts.localeCompare(b.ts))
}

const W = { todo: 0, doing: 0.4, review: 0.8, done: 1 }
function phaseProgress(ph) {
  const tasks = ph.tasks ?? []
  if (ph.status === 'concluida') return 100
  if (!tasks.length) return ph.status === 'em-andamento' ? 10 : 0
  return Math.round((tasks.reduce((s, t) => s + (W[t.status] ?? 0), 0) / tasks.length) * 100)
}
function progress(p) {
  if (p.status === 'concluido') return 100
  if (!p.phases.length) return 0
  let tot = 0
  let done = 0
  for (const ph of p.phases) {
    const w = Math.max(1, (ph.tasks ?? []).length)
    tot += w
    done += (phaseProgress(ph) / 100) * w
  }
  return Math.round((done / tot) * 100)
}
const daysUntil = (d) => (d && DATE.test(d) ? Math.round((new Date(d + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 86400000) : null)

/** Comentários que mencionam @claude depois da última ação do Claude no projeto. */
function pendingMentions(slug) {
  const acts = activity(slug)
  const lastClaude = [...acts].reverse().find((a) => a.author === 'claude')?.ts ?? ''
  return acts.filter((a) => a.type === 'comment' && a.author !== 'claude' && /@claude\b/i.test(a.text) && a.ts > lastClaude)
}

// ───────────────────────────── comandos ─────────────────────────────

function cmdStatus() {
  const hub = readHub()
  const ps = slugs().map(load).filter(Boolean)
  const order = { P0: 0, P1: 1, P2: 2, P3: 3 }
  ps.sort((a, b) => (order[a.priority] ?? 9) - (order[b.priority] ?? 9) || STATUSES.indexOf(a.status) - STATUSES.indexOf(b.status))
  console.log(c.bold(`\n${hub.name ?? 'GLHUB'} — ${ps.length} projetos — ${today()}\n`))
  for (const p of ps) {
    const tasks = p.phases.flatMap((ph) => ph.tasks ?? [])
    const open = tasks.filter((t) => t.status !== 'done')
    const late = open.filter((t) => (daysUntil(t.due) ?? 1) < 0)
    const cur = p.phases.find((ph) => ph.status === 'em-andamento') ?? p.phases.find((ph) => ph.status === 'pendente')
    const pr = progress(p)
    const bar = '█'.repeat(Math.round(pr / 10)) + c.dim('░'.repeat(10 - Math.round(pr / 10)))
    console.log(
      `${c.bold((p.priority ?? '--').padEnd(3))} ${bar} ${String(pr).padStart(3)}%  ${c.bold(p.title ?? p.slug)} ${c.dim(`(${p.slug})`)}`,
    )
    const bits = [`status: ${p.status}`, `fase: ${cur?.title ?? '—'}`, `tarefas: ${tasks.length - open.length}/${tasks.length}`]
    if (p.due) bits.push(`prazo: ${p.due}${p.status !== 'concluido' && daysUntil(p.due) < 0 ? c.red(' (vencido)') : ''}`)
    console.log(`    ${c.dim(bits.join(' · '))}`)
    if (late.length) console.log(`    ${c.red(`⚠ atrasadas: ${late.map((t) => `${t.title} (${t.id}, ${t.due})`).join('; ')}`)}`)
    const hot = p.risks.filter((r) => r.status !== 'mitigado' && r.impact === 'alto' && r.probability !== 'baixo')
    if (hot.length) console.log(`    ${c.yellow(`◆ riscos: ${hot.map((r) => r.title).join('; ')}`)}`)
    const pend = pendingMentions(p.slug)
    if (pend.length) console.log(`    ${c.cyan(`✉ ${pend.length} pedido(s) para @claude: ${pend.map((a) => `"${a.text.slice(0, 70)}"`).join(' ')}`)}`)
  }
  console.log()
}

function cmdCheck() {
  const hub = readHub()
  const memberIds = new Set(hub.members.map((m) => m.id))
  const pillars = new Set((readStrategy().pillars ?? []).map((p) => p.id))
  let errors = 0
  let warns = 0
  const err = (s, m) => (errors++, console.log(`${c.red('✗')} ${s}: ${m}`))
  const warn = (s, m) => (warns++, console.log(`${c.yellow('!')} ${s}: ${m}`))
  for (const slug of slugs()) {
    const p = load(slug)
    if (!p) {
      err(slug, 'pasta sem project.md')
      continue
    }
    if (p._error) {
      err(slug, p._error)
      continue
    }
    if (!p.title) err(slug, 'title obrigatório')
    if (!STATUSES.includes(p.status)) err(slug, `status inválido "${p.status}" (use: ${STATUSES.join(', ')})`)
    if (!PRIORITIES.includes(p.priority)) err(slug, `priority inválida "${p.priority}" (use: ${PRIORITIES.join(', ')})`)
    for (const k of ['impacto', 'esforco', 'confianca']) {
      const v = p.scores?.[k]
      if (v !== undefined && !(Number.isInteger(v) && v >= 1 && v <= 5)) err(slug, `scores.${k} deve ser inteiro de 1 a 5`)
    }
    for (const k of ['created', 'updated', 'start', 'due']) if (p[k] && !DATE.test(String(p[k]))) err(slug, `${k} deve ser AAAA-MM-DD`)
    for (const id of [p.owner, ...(p.members ?? [])].filter(Boolean)) if (!memberIds.has(id)) warn(slug, `membro desconhecido "${id}" (veja hub/hub.yml)`)
    if (p.pillar && pillars.size && !pillars.has(p.pillar)) warn(slug, `pilar desconhecido "${p.pillar}" (veja hub/strategy.md)`)
    const ids = new Set()
    const dup = (id, where) => {
      if (!id) err(slug, `${where} sem id`)
      else if (ids.has(id)) err(slug, `id duplicado "${id}" em ${where}`)
      ids.add(id)
    }
    for (const ph of p.phases) {
      dup(ph.id, `fase "${ph.title}"`)
      if (!PHASE.includes(ph.status)) err(slug, `fase "${ph.title}": status inválido "${ph.status}" (use: ${PHASE.join(', ')})`)
      for (const k of ['start', 'end']) if (ph[k] && !DATE.test(String(ph[k]))) err(slug, `fase "${ph.title}": ${k} deve ser AAAA-MM-DD`)
      if (ph.start && ph.end && ph.start > ph.end) warn(slug, `fase "${ph.title}" termina antes de começar`)
      for (const t of ph.tasks ?? []) {
        dup(t.id, `tarefa "${t.title}"`)
        if (!TASK.includes(t.status)) err(slug, `tarefa "${t.title}": status inválido "${t.status}" (use: ${TASK.join(', ')})`)
        if (t.assignee && !memberIds.has(t.assignee)) warn(slug, `tarefa "${t.title}": responsável desconhecido "${t.assignee}"`)
        if (t.due && !DATE.test(String(t.due))) err(slug, `tarefa "${t.title}": due deve ser AAAA-MM-DD`)
      }
      if ((ph.tasks ?? []).length && ph.tasks.every((t) => t.status === 'done') && ph.status !== 'concluida')
        warn(slug, `fase "${ph.title}" tem todas as tarefas feitas mas não está concluída`)
    }
    for (const o of p.objectives) {
      dup(o.id, `objetivo "${o.title}"`)
      for (const k of o.key_results ?? []) {
        dup(k.id, `resultado-chave "${k.title}"`)
        if (typeof k.current !== 'number' || typeof k.target !== 'number') err(slug, `resultado-chave "${k.title}": current e target devem ser números`)
      }
    }
    for (const r of p.risks) {
      dup(r.id, `risco "${r.title}"`)
      if (!LEVELS.includes(r.impact) || !LEVELS.includes(r.probability)) err(slug, `risco "${r.title}": impact/probability devem ser ${LEVELS.join('/')}`)
    }
    const actFile = path.join(PROJECTS, slug, 'activity.jsonl')
    if (fs.existsSync(actFile))
      fs.readFileSync(actFile, 'utf8')
        .split('\n')
        .forEach((l, i) => {
          if (!l.trim()) return
          try {
            const a = JSON.parse(l)
            if (!a.ts || !a.author || !a.text) err(slug, `activity.jsonl linha ${i + 1}: faltam ts/author/text`)
          } catch {
            err(slug, `activity.jsonl linha ${i + 1}: JSON inválido`)
          }
        })
    if (!fs.existsSync(path.join(PROJECTS, slug, 'CLAUDE.md'))) warn(slug, 'sem CLAUDE.md (memória do projeto)')
  }
  console.log(errors ? c.red(`\n${errors} erro(s), ${warns} aviso(s)`) : c.green(`\n✓ hub válido (${slugs().length} projetos, ${warns} aviso(s))`))
  process.exit(errors ? 1 : 0)
}

function cmdShow(slug) {
  const p = load(slug)
  if (!p) return console.error(c.red(`Projeto "${slug}" não encontrado. Projetos: ${slugs().join(', ')}`)), process.exit(1)
  const hub = readHub()
  const name = (id) => hub.members.find((m) => m.id === id)?.name ?? id ?? '—'
  console.log(c.bold(`\n${p.title}`) + c.dim(` (${slug}) — ${p.status} · ${p.priority} · ${progress(p)}%`))
  console.log(p.tagline ?? '')
  console.log(c.dim(`responsável: ${name(p.owner)} · equipe: ${(p.members ?? []).map(name).join(', ')} · ${p.start ?? '?'} → ${p.due ?? '?'}`))
  for (const ph of p.phases) {
    console.log(`\n${c.bold(`▸ ${ph.title}`)} ${c.dim(`[${ph.status}] id=${ph.id} ${ph.start ?? ''}→${ph.end ?? ''} ${phaseProgress(ph)}%`)}`)
    if (ph.goal) console.log(c.dim(`  ${ph.goal}`))
    for (const t of ph.tasks ?? []) {
      const mark = t.status === 'done' ? c.green('✓') : t.status === 'doing' ? c.cyan('◐') : t.status === 'review' ? c.yellow('◑') : '○'
      const late = t.status !== 'done' && daysUntil(t.due) < 0 ? c.red(' ATRASADA') : ''
      console.log(`  ${mark} ${t.title} ${c.dim(`id=${t.id} · ${t.status} · ${name(t.assignee)}${t.due ? ` · ${t.due}` : ''}`)}${late}`)
    }
  }
  if (p.objectives.length) {
    console.log(c.bold('\nObjetivos'))
    for (const o of p.objectives) {
      console.log(`  ${o.title} ${c.dim(`id=${o.id}`)}`)
      for (const k of o.key_results ?? []) console.log(`    - ${k.title}: ${k.current}/${k.target} ${k.unit ?? ''} ${c.dim(`id=${k.id}`)}`)
    }
  }
  if (p.risks.length) {
    console.log(c.bold('\nRiscos'))
    for (const r of p.risks) console.log(`  - ${r.title} ${c.dim(`(${r.impact}/${r.probability}, ${r.status}) id=${r.id}`)}`)
  }
  const docs = path.join(PROJECTS, slug, 'docs')
  if (fs.existsSync(docs)) console.log(c.bold('\nDocumentos: ') + fs.readdirSync(docs).join(', '))
  const acts = activity(slug).slice(-10)
  if (acts.length) {
    console.log(c.bold('\nAtividade recente'))
    for (const a of acts) console.log(`  ${c.dim(a.ts.slice(0, 16).replace('T', ' '))} ${name(a.author)}: ${a.text.replace(/\n/g, ' ')}`)
  }
  const pend = pendingMentions(slug)
  if (pend.length) console.log(c.cyan(`\n✉ Pedidos pendentes para @claude:\n${pend.map((a) => `  - ${name(a.author)}: ${a.text}`).join('\n')}`))
  console.log()
}

function cmdLog(slug, author, text, type = 'claude') {
  if (!slug || !author || !text) return console.error('uso: hub log <slug> <autor> "<texto>" [tipo]'), process.exit(1)
  if (!fs.existsSync(path.join(PROJECTS, slug))) return console.error(c.red(`Projeto "${slug}" não encontrado`)), process.exit(1)
  const entry = { id: uid('a-'), ts: new Date().toISOString(), author, type, text }
  fs.appendFileSync(path.join(PROJECTS, slug, 'activity.jsonl'), JSON.stringify(entry) + '\n')
  console.log(c.green('✓ atividade registrada'), c.dim(JSON.stringify(entry)))
}

function cmdNew(title, author = 'claude') {
  if (!title) return console.error('uso: hub new "<título>" [autor]'), process.exit(1)
  let slug = slugify(title) || 'projeto'
  for (let i = 2; fs.existsSync(path.join(PROJECTS, slug)); i++) slug = `${slugify(title)}-${i}`
  const dir = path.join(PROJECTS, slug)
  fs.mkdirSync(path.join(dir, 'docs'), { recursive: true })
  const data = {
    title,
    tagline: '',
    status: 'ideia',
    priority: 'P2',
    scores: { impacto: 3, esforco: 3, confianca: 3 },
    owner: author,
    members: [author],
    tags: [],
    icon: {},
    created: today(),
    updated: today(),
    objectives: [],
    risks: [],
    phases: [],
  }
  const body = '## Visão\n\n\n## Problema\n\n\n## Proposta\n\n\n## Sucesso significa…\n\n- \n'
  fs.writeFileSync(path.join(dir, 'project.md'), `---\n${yaml.dump(data, { schema: yaml.CORE_SCHEMA, lineWidth: 110 })}---\n\n${body}`)
  fs.writeFileSync(
    path.join(dir, 'CLAUDE.md'),
    `# Memória do projeto: ${title}\n\n## Contexto\n\n- Projeto criado em ${today()}.\n\n## Decisões\n\n- (nenhuma ainda)\n\n## Próximos passos sugeridos\n\n- \n`,
  )
  fs.writeFileSync(
    path.join(dir, 'activity.jsonl'),
    JSON.stringify({ id: uid('a-'), ts: new Date().toISOString(), author, type: 'create', text: `criou o projeto **${title}**` }) + '\n',
  )
  console.log(c.green(`✓ criado hub/projects/${slug}/`), c.dim('(project.md, CLAUDE.md, activity.jsonl, docs/)'))
  console.log(slug)
}

const [cmd, ...args] = process.argv.slice(2)
switch (cmd) {
  case 'status':
    cmdStatus()
    break
  case 'check':
    cmdCheck()
    break
  case 'show':
    cmdShow(args[0])
    break
  case 'log':
    cmdLog(...args)
    break
  case 'new':
    cmdNew(args[0], args[1])
    break
  case 'id':
    console.log(uid(args[0] ?? ''))
    break
  default:
    console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 10).join('\n').replace(/^\/\/ ?/gm, ''))
}
