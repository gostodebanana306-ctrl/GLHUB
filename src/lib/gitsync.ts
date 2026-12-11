// Sincronização opcional com git (HUB_GIT_SYNC=1).
// Fecha o ciclo: edições feitas na interface viram commits; commits do Claude chegam à interface.
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const run = promisify(execFile)
const enabled = process.env.HUB_GIT_SYNC === '1'
const cwd = process.cwd()

let timer: NodeJS.Timeout | null = null
let pending: string[] = []
let busy = false
let pullStarted = false

async function git(...args: string[]) {
  return run('git', args, { cwd, timeout: 60_000 })
}

async function flush() {
  if (busy) {
    timer = setTimeout(flush, 5_000)
    return
  }
  busy = true
  const msgs = pending.splice(0)
  try {
    await git('add', 'hub')
    const { stdout } = await git('status', '--porcelain', 'hub')
    if (stdout.trim()) {
      const title = msgs.length === 1 ? msgs[0] : `${msgs.length} atualizações no hub`
      const body = msgs.length > 1 ? '\n\n' + msgs.map((m) => `- ${m}`).join('\n') : ''
      await git('commit', '-m', `hub: ${title}${body}`)
    }
    await git('pull', '--rebase', '--autostash')
    await git('push')
  } catch (e) {
    console.error('[glhub] git sync falhou:', (e as Error).message)
  } finally {
    busy = false
  }
}

export function scheduleGitSync(message: string) {
  if (!enabled) return
  startPulling()
  pending.push(message)
  if (timer) clearTimeout(timer)
  timer = setTimeout(flush, 8_000)
}

export function startPulling() {
  if (!enabled || pullStarted) return
  pullStarted = true
  const every = Number(process.env.HUB_GIT_PULL_INTERVAL ?? 60) * 1000
  setInterval(async () => {
    if (busy || pending.length) return
    try {
      await git('pull', '--rebase', '--autostash')
    } catch (e) {
      console.error('[glhub] git pull falhou:', (e as Error).message)
    }
  }, every).unref()
}
