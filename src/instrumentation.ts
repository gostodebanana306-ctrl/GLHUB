// Executa uma vez quando o servidor sobe, antes de atender qualquer requisição.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  if (process.env.HUB_GIT_REPO || process.env.HUB_GIT_SYNC === '1') {
    const { prepareCheckout, startPulling } = await import('./lib/gitsync')
    await prepareCheckout() // com HUB_GIT_REPO: clona o repositório e aponta o hub para ele
    startPulling()
    console.log('[glhub] sincronização git ativa')
  }
}
