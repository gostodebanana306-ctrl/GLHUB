import type { Metadata } from 'next'
import { listProjects } from '@/lib/store'
import { toCardData } from '@/lib/derive'
import { PriorityBoard } from '@/components/PriorityBoard'

export const metadata: Metadata = { title: 'Prioridades', description: 'Matriz de impacto e esforço dos projetos do grupo.' }

export default async function PrioridadesPage() {
  const projects = await listProjects()
  return (
    <div className="col" style={{ gap: 24 }}>
      <header className="reveal">
        <div className="eyebrow">Onde investir energia</div>
        <h1 className="display h1" style={{ marginTop: 8 }}>
          Prioridades <span className="italic-serif grad-text">com clareza.</span>
        </h1>
        <p className="lead" style={{ marginTop: 10 }}>
          Arraste cada projeto pela matriz: para cima quanto maior o impacto, para a direita quanto maior o esforço. O tamanho do
          ícone mostra nossa confiança. O ranking ICE se atualiza sozinho.
        </p>
      </header>
      <PriorityBoard cards={projects.map(toCardData)} />
    </div>
  )
}
