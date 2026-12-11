// Executa uma vez quando o servidor sobe.
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.HUB_GIT_SYNC === '1') {
    const { startPulling } = await import('./lib/gitsync')
    startPulling()
    console.log('[glhub] sincronização git ativa')
  }
}
