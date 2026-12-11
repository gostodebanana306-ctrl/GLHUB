'use client'
import { useState } from 'react'
import { Brain, ClipboardCopy, Pencil, Terminal } from 'lucide-react'
import { useHub } from '../HubProvider'
import { Markdown } from '../Markdown'
import { MarkdownEditor } from '../MarkdownEditor'
import { ClaudeMark } from '../ui'
import { saveMemoryAction } from '@/app/actions'
import { projectProgress } from '@/lib/derive'
import type { Activity, Member, Project } from '@/lib/types'
import { PRIORITY_META, STATUS_META, TASK_META } from '@/lib/util'

/** Monta um briefing completo do projeto para colar em qualquer conversa com o Claude. */
export function buildBriefing(p: Project, memory: string, activity: Activity[], members: Member[], url: string) {
  const name = (id?: string) => members.find((m) => m.id === id)?.name ?? id ?? '—'
  const lines: string[] = []
  lines.push(`# Briefing do projeto "${p.title}" (GLHUB)`, '')
  lines.push(`Link: ${url}`)
  lines.push(`Status: ${STATUS_META[p.status].label} · Prioridade: ${p.priority} (${PRIORITY_META[p.priority].label}) · Progresso: ${projectProgress(p)}%`)
  lines.push(`Responsável: ${name(p.owner)} · Equipe: ${p.members.map(name).join(', ')}`)
  if (p.start || p.due) lines.push(`Período: ${p.start ?? '?'} → ${p.due ?? '?'}`)
  lines.push(`Resumo: ${p.tagline}`, '', '## Descrição', '', p.body.trim(), '')
  if (p.objectives.length) {
    lines.push('## Objetivos')
    for (const o of p.objectives) {
      lines.push(`- ${o.title}`)
      for (const k of o.key_results) lines.push(`  - ${k.title}: ${k.current}/${k.target} ${k.unit ?? ''}`)
    }
    lines.push('')
  }
  if (p.phases.length) {
    lines.push('## Fases e tarefas')
    for (const ph of p.phases) {
      lines.push(`### ${ph.title} [${ph.status}] (id: ${ph.id})${ph.goal ? ` — ${ph.goal}` : ''}`)
      for (const t of ph.tasks)
        lines.push(`- [${t.status === 'done' ? 'x' : ' '}] ${t.title} — ${TASK_META[t.status].label}${t.assignee ? ` · ${name(t.assignee)}` : ''}${t.due ? ` · prazo ${t.due}` : ''} (id: ${t.id})`)
    }
    lines.push('')
  }
  if (p.risks.length) {
    lines.push('## Riscos')
    for (const r of p.risks) lines.push(`- ${r.title} (impacto ${r.impact}, prob. ${r.probability}, ${r.status})${r.mitigation ? ` — ${r.mitigation}` : ''}`)
    lines.push('')
  }
  lines.push('## Memória do Claude', '', memory.trim(), '')
  const recent = activity.slice(0, 12)
  if (recent.length) {
    lines.push('## Atividade recente')
    for (const a of recent) lines.push(`- ${a.ts.slice(0, 10)} ${name(a.author)}: ${a.text.replace(/\n/g, ' ')}`)
    lines.push('')
  }
  lines.push(
    '---',
    'Você é o Claude, membro do grupo neste projeto. Analise o estado atual e responda com:',
    '1. Um diagnóstico curto (o que está bem, o que preocupa).',
    '2. Os próximos 3 a 5 passos mais importantes, com responsável sugerido.',
    '3. Ajustes sugeridos nas fases/tarefas (cite os ids).',
    '4. Uma atualização para a seção "Memória do Claude".',
  )
  return lines.join('\n')
}

export function MemoryTab({ p, memory, activity, url }: { p: Project; memory: string; activity: Activity[]; url: string }) {
  const { canEdit, run, members, toast } = useHub()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(memory)
  const save = async () => {
    const r = await run(saveMemoryAction(p.slug, draft), 'Memória atualizada')
    if (r.ok) setEditing(false)
  }
  const copy = async (text: string, msg: string) => {
    await navigator.clipboard.writeText(text)
    toast(msg)
  }

  return (
    <div className="grid g-main gap-lg">
      <div className="card claude-panel" style={{ padding: '26px 30px' }}>
        <div className="row between" style={{ marginBottom: 10 }}>
          <div className="row" style={{ gap: 10 }}>
            <Brain size={18} className="claude-mark" />
            <div>
              <div className="h3">Memória do Claude</div>
              <div className="tiny muted mono">hub/projects/{p.slug}/CLAUDE.md</div>
            </div>
          </div>
          {canEdit && !editing && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setDraft(memory)
                setEditing(true)
              }}
            >
              <Pencil /> Editar
            </button>
          )}
        </div>
        {editing ? (
          <div className="col" style={{ gap: 12 }}>
            <MarkdownEditor value={draft} onChange={setDraft} onSave={save} minHeight={380} />
            <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
              <button className="btn" onClick={() => setEditing(false)}>
                Cancelar
              </button>
              <button className="btn btn-primary" onClick={save}>
                Salvar memória
              </button>
            </div>
          </div>
        ) : memory.trim() ? (
          <Markdown>{memory}</Markdown>
        ) : (
          <div className="empty">Sem memória ainda.</div>
        )}
      </div>

      <aside className="col" style={{ gap: 18 }}>
        <div className="card card-pad">
          <div className="row" style={{ gap: 8 }}>
            <ClaudeMark size={18} className="claude-mark" />
            <h3 className="h3">O que é isto?</h3>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>
            É o caderno de trabalho do Claude neste projeto: contexto, decisões e próximos passos. O Claude Code carrega este arquivo
            automaticamente ao trabalhar na pasta do projeto — e o atualiza a cada iteração.
          </p>
        </div>

        <div className="card card-pad">
          <div className="row" style={{ gap: 8 }}>
            <Terminal size={16} className="muted" />
            <h3 className="h3">No Claude Code</h3>
          </div>
          <div className="col" style={{ gap: 8, marginTop: 12 }}>
            {[
              [`/evoluir-projeto ${p.slug}`, 'Analisa, atualiza fases e tarefas, responde a conversa'],
              [`/planejar-projeto ${p.slug}`, 'Cria fases, tarefas, OKRs e riscos'],
              ['/relatorio-hub', 'Relatório do hub inteiro + prioridades'],
            ].map(([cmd, hint]) => (
              <button key={cmd} className="task" style={{ border: 0, background: 'var(--panel-2)', textAlign: 'left', cursor: 'pointer' }} onClick={() => copy(cmd, 'Comando copiado')}>
                <div className="grow">
                  <div className="mono small">{cmd}</div>
                  <div className="tiny faint">{hint}</div>
                </div>
                <ClipboardCopy size={14} className="faint" />
              </button>
            ))}
          </div>
        </div>

        <div className="card card-pad">
          <h3 className="h3">Em qualquer chat com o Claude</h3>
          <p className="small muted" style={{ margin: '8px 0 12px' }}>
            Copie um briefing completo do projeto (descrição, fases, tarefas, riscos, memória e conversa) e cole no claude.ai.
          </p>
          <button className="btn btn-claude" style={{ width: '100%' }} onClick={() => copy(buildBriefing(p, memory, activity, members, url), 'Briefing copiado — cole no Claude')}>
            <ClipboardCopy /> Copiar briefing para o Claude
          </button>
        </div>
      </aside>
    </div>
  )
}
