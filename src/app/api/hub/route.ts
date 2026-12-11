// Exportação completa do hub em JSON — útil para integrações, backups e automações.
import { getStrategy, listProjects, readHub } from '@/lib/store'
import { projectHealth, projectProgress, taskCounts } from '@/lib/derive'
import { connection } from 'next/server'
import { STATIC } from '@/lib/mode'

// Marcador exigido pela exportação estática. No servidor a rota continua dinâmica por causa do connection().
export const revalidate = 60

export async function GET() {
  // Servidor: sempre atual. Site estático (HUB_STATIC=1): gerado uma vez no build.
  if (!STATIC) await connection()
  const [hub, projects, strategy] = await Promise.all([readHub(), listProjects(), getStrategy()])
  return Response.json({
    hub,
    strategy,
    projects: projects.map((p) => ({ ...p, progress: projectProgress(p), health: projectHealth(p), tasks: taskCounts(p) })),
    generated: new Date().toISOString(),
  })
}
