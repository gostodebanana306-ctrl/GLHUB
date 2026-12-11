// Exportação completa do hub em JSON — útil para integrações, backups e automações.
import { getStrategy, listProjects, readHub } from '@/lib/store'
import { projectHealth, projectProgress, taskCounts } from '@/lib/derive'

export const dynamic = 'force-dynamic'

export async function GET() {
  const [hub, projects, strategy] = await Promise.all([readHub(), listProjects(), getStrategy()])
  return Response.json({
    hub,
    strategy,
    projects: projects.map((p) => ({ ...p, progress: projectProgress(p), health: projectHealth(p), tasks: taskCounts(p) })),
    generated: new Date().toISOString(),
  })
}
