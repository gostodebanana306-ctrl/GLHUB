import type { Metadata } from 'next'
import { getStrategy } from '@/lib/store'
import { NewProjectForm } from '@/components/NewProjectForm'

export const metadata: Metadata = { title: 'Novo projeto' }

export default async function NovoPage() {
  const strategy = await getStrategy()
  return <NewProjectForm pillars={strategy.pillars} />
}
