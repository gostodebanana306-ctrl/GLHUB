// Sincronização com git — o repositório GitHub como armazenamento permanente do hub.
//
// Modos:
//  • Local (padrão): nada acontece. Você versiona hub/ manualmente.
//  • HUB_GIT_SYNC=1: o servidor faz commit/push das edições e pull periódico, na pasta atual.
//  • HUB_GIT_REPO=<url>: ao subir, o servidor CLONA o repositório (com HUB_GIT_TOKEN) e passa a ler/gravar
//    o hub nesse clone. Ideal para hospedagens sem disco permanente (ex.: Render gratuito): os dados
//    vivem no GitHub, o disco do servidor é só um cache.
import { execFile, execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'

const run = promisify(execFile)

interface SyncState {
  enabled: boolean
  root: string
  timer: NodeJS.Timeout | null
  pullTimer: NodeJS.Timeout | null
  pending: string[]
  busy: boolean
  pulling: boolean
  lastPush?: string
  lastPull?: string
  lastError?: string
  head?: string
}

// Estado no globalThis: instrumentation e as rotas podem carregar cópias diferentes deste módulo.
const g = globalThis as unknown as { __glhubSync?: SyncState }
const state: SyncState = (g.__glhubSync ??= {
  enabled: process.env.HUB_GIT_SYNC === '1' || !!process.env.HUB_GIT_REPO,
  root: process.env.HUB_REPO_DIR ?? process.cwd(),
  timer: null,
  pullTimer: null,
  pending: [],
  busy: false,
  pulling: false,
})

const token = () => process.env.HUB_GIT_TOKEN ?? process.env.GITHUB_TOKEN ?? ''

/** Nunca deixa o token aparecer em logs ou na rota de saúde. */
function mask(s: string) {
  const t = token()
  let out = s.replace(/https:\/\/[^@\s/]+@/g, 'https://***@')
  if (t) out = out.split(t).join('***')
  return out
}

function authUrl(url: string) {
  const t = token()
  if (!t || !url.startsWith('https://')) return url
  return url.replace('https://', `https://x-access-token:${encodeURIComponent(t)}@`)
}

async function git(...args: string[]) {
  return run('git', args, { cwd: state.root, timeout: 90_000, maxBuffer: 10 * 1024 * 1024 })
}

function fail(where: string, e: unknown) {
  const msg = mask(`${where}: ${(e as { stderr?: string }).stderr || (e as Error).message}`).trim().slice(0, 600)
  state.lastError = `${new Date().toISOString()} ${msg}`
  console.error('[glhub] git', msg)
}

/** Clona (ou atualiza) o repositório e aponta o hub para ele. Chamado por instrumentation.ts. */
export async function prepareCheckout() {
  const repo = process.env.HUB_GIT_REPO
  if (!repo) return
  const branch = process.env.HUB_GIT_BRANCH ?? 'main'
  const dir = path.resolve(/*turbopackIgnore: true*/ process.env.HUB_DATA_DIR ?? path.join(process.cwd(), '.hub-data'))
  state.root = dir
  try {
    const fresh = !fs.existsSync(/*turbopackIgnore: true*/ path.join(dir, '.git'))
    if (fresh) {
      fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(dir), { recursive: true })
      await run('git', ['clone', '--branch', branch, '--single-branch', authUrl(repo), dir], { timeout: 180_000 })
    }
    await git('config', 'user.name', process.env.HUB_GIT_NAME ?? 'GLHUB')
    await git('config', 'user.email', process.env.HUB_GIT_EMAIL ?? 'glhub@users.noreply.github.com')
    if (!fresh) {
      // Disco preservado entre reinícios (Railway com volume): atualiza e envia o que ficou pendente.
      await git('remote', 'set-url', 'origin', authUrl(repo))
      await git('checkout', branch)
      await git('add', '-A', 'hub')
      const { stdout } = await git('status', '--porcelain', 'hub')
      if (stdout.trim()) await git('commit', '-m', 'hub: alterações recuperadas após reinício')
      if (await pullSafely()) await pushIfAhead()
    }
    process.env.HUB_DIR = path.join(/*turbopackIgnore: true*/ dir, 'hub')
    process.env.HUB_REPO_DIR = dir
    state.enabled = true
    state.lastPull = new Date().toISOString()
    state.head = (await git('rev-parse', '--short', 'HEAD')).stdout.trim()
    console.log(`[glhub] hub carregado de ${mask(repo)} (${branch} @ ${state.head})`)
  } catch (e) {
    fail('clone', e)
    throw new Error(`[glhub] não foi possível clonar o repositório: ${state.lastError}`)
  }
}

/** Envia commits locais que ainda não estão no remoto (ex.: após resolver um conflito). */
async function pushIfAhead() {
  const { stdout } = await git('rev-list', '--count', '@{u}..HEAD').catch(() => ({ stdout: '1' }))
  if (Number(stdout.trim()) > 0) {
    await git('push', 'origin', 'HEAD')
    state.lastPush = new Date().toISOString()
  }
}

/**
 * pull com rebase. activity.jsonl junta as duas versões (merge=union em .gitattributes).
 * Se ainda houver conflito no mesmo trecho de um arquivo, a edição feita no servidor (pela interface)
 * vence naquele trecho; o restante se combina e a outra versão continua no histórico do git.
 */
async function pullSafely() {
  try {
    await git('pull', '--rebase', '--autostash')
    return true
  } catch {
    await git('rebase', '--abort').catch(() => {})
  }
  try {
    // Durante o rebase, "theirs" são os commits locais sendo reaplicados.
    await git('pull', '--rebase', '--autostash', '-X', 'theirs')
    console.warn('[glhub] conflito resolvido automaticamente (edição do hub prevaleceu no trecho conflitante)')
    return true
  } catch (e) {
    await git('rebase', '--abort').catch(() => {})
    fail('pull', e)
    return false
  }
}

function commitMessage(msgs: string[]) {
  const title = msgs.length === 1 ? msgs[0] : `${msgs.length} atualizações no hub`
  const body = msgs.length > 1 ? '\n\n' + msgs.map((m) => `- ${m}`).join('\n') : ''
  return `hub: ${title}${body}`
}

async function flush() {
  state.timer = null
  if (state.busy) {
    state.timer = setTimeout(flush, 3_000)
    return
  }
  state.busy = true
  const msgs = state.pending.splice(0)
  try {
    await git('add', '-A', 'hub')
    const { stdout } = await git('status', '--porcelain', 'hub')
    if (stdout.trim()) await git('commit', '-m', commitMessage(msgs.length ? msgs : ['atualização']))
    if (await pullSafely()) {
      await git('push', 'origin', 'HEAD')
      state.lastPush = new Date().toISOString()
      state.head = (await git('rev-parse', '--short', 'HEAD')).stdout.trim()
      state.lastError = undefined
    }
  } catch (e) {
    fail('push', e)
    // Tenta de novo mais tarde; o commit local não se perde enquanto o servidor estiver de pé.
    if (!state.timer) state.timer = setTimeout(flush, 30_000)
  } finally {
    state.busy = false
  }
}

/** Chamado a cada gravação no hub. Agrupa edições próximas num único commit. */
export function scheduleGitSync(message: string) {
  if (!state.enabled) return
  startPulling()
  state.pending.push(message.replace(/\s+/g, ' ').slice(0, 100))
  if (state.timer) clearTimeout(state.timer)
  state.timer = setTimeout(flush, Number(process.env.HUB_GIT_DEBOUNCE ?? 4) * 1000)
}

export function startPulling() {
  if (!state.enabled || state.pullTimer) return
  const every = Number(process.env.HUB_GIT_PULL_INTERVAL ?? 60) * 1000
  state.pullTimer = setInterval(async () => {
    if (state.busy || state.pending.length || state.pulling) return
    state.pulling = true
    try {
      if (await pullSafely()) {
        await pushIfAhead()
        state.lastPull = new Date().toISOString()
        state.head = (await git('rev-parse', '--short', 'HEAD')).stdout.trim()
      }
    } catch (e) {
      fail('push', e)
    } finally {
      state.pulling = false
    }
  }, every)
  state.pullTimer.unref()

  // Ao desligar (deploy, hibernação), envia o que estiver pendente — de forma síncrona,
  // para o processo não terminar antes do push.
  process.once('SIGTERM', () => {
    if (!state.pending.length && !state.timer) return
    try {
      const opts = { cwd: state.root, timeout: 20_000, stdio: 'ignore' as const }
      execFileSync('git', ['add', '-A', 'hub'], opts)
      try {
        execFileSync('git', ['commit', '-m', commitMessage(state.pending.length ? state.pending : ['atualização'])], opts)
      } catch {
        /* nada para commitar */
      }
      execFileSync('git', ['pull', '--rebase', '--autostash'], opts)
      execFileSync('git', ['push', 'origin', 'HEAD'], opts)
      console.log('[glhub] alterações pendentes enviadas antes de desligar')
    } catch (e) {
      console.error('[glhub] falha ao enviar no desligamento:', mask(String(e)))
    }
  })
}

export function syncStatus() {
  return {
    enabled: state.enabled,
    mode: process.env.HUB_GIT_REPO ? 'repositorio' : state.enabled ? 'pasta-local' : 'desligado',
    branch: process.env.HUB_GIT_REPO ? (process.env.HUB_GIT_BRANCH ?? 'main') : undefined,
    head: state.head,
    pending: state.pending.length,
    lastPush: state.lastPush,
    lastPull: state.lastPull,
    lastError: state.lastError,
  }
}
