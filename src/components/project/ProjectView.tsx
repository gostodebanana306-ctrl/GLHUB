'use client'
import { useEffect, useState } from 'react'
import { Brain, FileText, LayoutTemplate, ListChecks, MessagesSquare } from 'lucide-react'
import { ProjectHeader } from './ProjectHeader'
import { OverviewTab } from './OverviewTab'
import { ExecutionTab } from './ExecutionTab'
import { DocsTab } from './DocsTab'
import { ConversationTab } from './ConversationTab'
import { MemoryTab } from './MemoryTab'
import { taskCounts } from '@/lib/derive'
import type { Activity, DocMeta, FileEntry, Pillar, Project } from '@/lib/types'

const TABS = [
  { id: 'visao', label: 'Visão geral', icon: LayoutTemplate },
  { id: 'execucao', label: 'Execução', icon: ListChecks },
  { id: 'docs', label: 'Documentos', icon: FileText },
  { id: 'conversa', label: 'Conversa', icon: MessagesSquare },
  { id: 'claude', label: 'Memória Claude', icon: Brain },
] as const
type Tab = (typeof TABS)[number]['id']

export function ProjectView(props: {
  project: Project
  docs: DocMeta[]
  files: FileEntry[]
  memory: string
  activity: Activity[]
  pillars: Pillar[]
  url: string
  initialTab?: string
}) {
  const { project: p } = props
  const [tab, setTab] = useState<Tab>(TABS.some((t) => t.id === props.initialTab) ? (props.initialTab as Tab) : 'visao')
  // Site estático: o HTML é o mesmo para qualquer ?aba=, então a aba é lida da URL no navegador.
  useEffect(() => {
    if (process.env.HUB_STATIC !== '1') return
    const a = new URLSearchParams(window.location.search).get('aba')
    if (a && TABS.some((t) => t.id === a)) setTab(a as Tab)
  }, [])
  const select = (t: Tab) => {
    setTab(t)
    const u = new URL(window.location.href)
    if (t === 'visao') u.searchParams.delete('aba')
    else u.searchParams.set('aba', t)
    window.history.replaceState(null, '', u)
  }
  const counts: Partial<Record<Tab, number>> = {
    execucao: taskCounts(p).total - taskCounts(p).done,
    docs: props.docs.length + props.files.length,
    conversa: props.activity.filter((a) => a.type === 'comment').length,
  }
  return (
    <div className="col" style={{ gap: 22 }}>
      <ProjectHeader p={p} pillars={props.pillars} url={props.url} />
      <nav className="tabs" style={{ position: 'sticky', top: 74, zIndex: 10, backdropFilter: 'blur(16px)' }}>
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => select(t.id)}>
            <t.icon className={t.id === 'claude' ? 'claude-mark' : undefined} />
            {t.label}
            {!!counts[t.id] && <span className="n">{counts[t.id]}</span>}
          </button>
        ))}
      </nav>
      <div key={tab} className="reveal">
        {tab === 'visao' && <OverviewTab p={p} />}
        {tab === 'execucao' && <ExecutionTab p={p} />}
        {tab === 'docs' && <DocsTab p={p} docs={props.docs} files={props.files} />}
        {tab === 'conversa' && <ConversationTab p={p} activity={props.activity} />}
        {tab === 'claude' && <MemoryTab p={p} memory={props.memory} activity={props.activity} url={props.url} />}
      </div>
    </div>
  )
}
