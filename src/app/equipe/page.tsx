import type { Metadata } from 'next'
import { listProjects, readHub } from '@/lib/store'
import { allTasks } from '@/lib/derive'
import { TeamView, type MemberLoad } from '@/components/TeamView'

export const metadata: Metadata = { title: 'Equipe', description: 'Quem faz parte do grupo e no que cada um está trabalhando.' }

export default async function EquipePage() {
  const [hub, projects] = await Promise.all([readHub(), listProjects()])
  const loads: MemberLoad[] = hub.members.map((m) => {
    const tasks = projects.flatMap((p) =>
      allTasks(p)
        .filter((t) => t.assignee === m.id)
        .map((t) => ({ id: t.id, title: t.title, status: t.status, due: t.due, project: { slug: p.slug, title: p.title, icon: p.icon } })),
    )
    return {
      id: m.id,
      open: tasks.filter((t) => t.status !== 'done'),
      done: tasks.filter((t) => t.status === 'done').length,
      leads: projects.filter((p) => p.owner === m.id).map((p) => ({ slug: p.slug, title: p.title, icon: p.icon })),
      member: projects.filter((p) => p.members.includes(m.id)).length,
    }
  })
  return <TeamView hubName={hub.name} tagline={hub.tagline} loads={loads} />
}
