import type { Metadata } from 'next'
import { getStrategy, listProjects } from '@/lib/store'
import { toCardData } from '@/lib/derive'
import { ProjectsBrowser } from '@/components/ProjectsBrowser'
import { STATIC } from '@/lib/mode'

export const metadata: Metadata = { title: 'Projetos', description: 'Todas as criações e projetos do grupo.' }

export default async function ProjetosPage({ searchParams }: { searchParams: Promise<{ status?: string; tag?: string }> }) {
  // No site estático os filtros vêm da URL no navegador (ProjectsBrowser).
  const [projects, strategy, sp] = await Promise.all([listProjects(), getStrategy(), STATIC ? ({} as { status?: string; tag?: string }) : searchParams])
  return (
    <div className="col" style={{ gap: 24 }}>
      <header className="reveal">
        <div className="eyebrow">Biblioteca de criações</div>
        <h1 className="display h1" style={{ marginTop: 8 }}>
          Projetos <span className="italic-serif grad-text">& ideias</span>
        </h1>
        <p className="lead" style={{ marginTop: 10 }}>
          Cada ideia tem sua página, seu ícone e seu ritmo. Arraste no quadro para mudar o estágio.
        </p>
      </header>
      <ProjectsBrowser cards={projects.map(toCardData)} pillars={strategy.pillars} initialStatus={sp.status} initialTag={sp.tag} />
    </div>
  )
}
