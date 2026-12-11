// Verificação de saúde (usada pela hospedagem) + estado da sincronização com o GitHub.
import { listProjectSlugs } from '@/lib/store'
import { syncStatus } from '@/lib/gitsync'
import { connection } from 'next/server'
import { STATIC } from '@/lib/mode'

// Marcador exigido pela exportação estática. No servidor a rota continua dinâmica por causa do connection().
export const revalidate = 60

export async function GET() {
  // Servidor: sempre atual. Site estático (HUB_STATIC=1): gerado uma vez no build.
  if (!STATIC) await connection()
  const projects = (await listProjectSlugs()).length
  const sync = STATIC ? { enabled: false, mode: 'site-estatico' } : syncStatus()
  return Response.json({ ok: true, projects, sync, time: new Date().toISOString() })
}
