import type { Metadata } from 'next'
import { getStrategy, listProjects } from '@/lib/store'
import { toCardData } from '@/lib/derive'
import { StrategyView } from '@/components/StrategyView'

export const metadata: Metadata = { title: 'Estratégia', description: 'Visão, pilares e objetivos do grupo.' }

export default async function EstrategiaPage() {
  const [strategy, projects] = await Promise.all([getStrategy(), listProjects()])
  return <StrategyView strategy={strategy} cards={projects.map(toCardData)} />
}
