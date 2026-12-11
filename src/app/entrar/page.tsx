import type { Metadata } from 'next'
import { UnlockForm } from '@/components/UnlockForm'

export const metadata: Metadata = { title: 'Desbloquear edição', robots: { index: false } }

export default function EntrarPage() {
  return <UnlockForm />
}
