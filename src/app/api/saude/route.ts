// Verificação de saúde (usada pela hospedagem) + estado da sincronização com o GitHub.
import { listProjectSlugs } from '@/lib/store'
import { syncStatus } from '@/lib/gitsync'

export const dynamic = 'force-dynamic'

export async function GET() {
  const projects = (await listProjectSlugs()).length
  return Response.json({ ok: true, projects, sync: syncStatus(), time: new Date().toISOString() })
}
