'use client'
import { useRef, useState } from 'react'
import { Bold, Code2, Columns2, Eye, Heading2, Italic, Link2, List, ListChecks, Pencil, Quote, Table, Workflow } from 'lucide-react'
import { Markdown } from './Markdown'

type Mode = 'split' | 'edit' | 'preview'

export function MarkdownEditor({
  value,
  onChange,
  onSave,
  placeholder = 'Escreva em Markdown…',
  minHeight = 420,
}: {
  value: string
  onChange: (v: string) => void
  onSave?: () => void
  placeholder?: string
  minHeight?: number
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [mode, setMode] = useState<Mode>('split')

  const wrap = (before: string, after = before, fallback = 'texto') => {
    const ta = ref.current
    if (!ta) return
    const { selectionStart: s, selectionEnd: e } = ta
    const sel = value.slice(s, e) || fallback
    const next = value.slice(0, s) + before + sel + after + value.slice(e)
    onChange(next)
    requestAnimationFrame(() => {
      ta.focus()
      ta.setSelectionRange(s + before.length, s + before.length + sel.length)
    })
  }
  const line = (prefix: string) => {
    const ta = ref.current
    if (!ta) return
    const s = ta.selectionStart
    const start = value.lastIndexOf('\n', s - 1) + 1
    onChange(value.slice(0, start) + prefix + value.slice(start))
    requestAnimationFrame(() => {
      ta.focus()
      ta.setSelectionRange(s + prefix.length, s + prefix.length)
    })
  }
  const insert = (block: string) => {
    const ta = ref.current
    const s = ta?.selectionStart ?? value.length
    onChange(value.slice(0, s) + block + value.slice(s))
  }

  const tools = [
    { icon: Heading2, title: 'Título', fn: () => line('## ') },
    { icon: Bold, title: 'Negrito', fn: () => wrap('**') },
    { icon: Italic, title: 'Itálico', fn: () => wrap('_') },
    { icon: List, title: 'Lista', fn: () => line('- ') },
    { icon: ListChecks, title: 'Checklist', fn: () => line('- [ ] ') },
    { icon: Quote, title: 'Citação', fn: () => line('> ') },
    { icon: Code2, title: 'Código', fn: () => wrap('`') },
    { icon: Link2, title: 'Link', fn: () => wrap('[', '](https://)', 'link') },
    { icon: Table, title: 'Tabela', fn: () => insert('\n| Coluna | Coluna |\n|---|---|\n| valor | valor |\n') },
    {
      icon: Workflow,
      title: 'Diagrama (Mermaid)',
      fn: () => insert('\n```mermaid\nflowchart LR\n  A[Ideia] --> B[Plano] --> C[Entrega]\n```\n'),
    },
  ]

  return (
    <div className={`editor ${mode !== 'split' ? 'single' : ''}`}>
      <div className="editor-toolbar">
        {tools.map((t) => (
          <button key={t.title} type="button" className="btn btn-ghost btn-xs icon-btn" title={t.title} onClick={t.fn} disabled={mode === 'preview'}>
            <t.icon />
          </button>
        ))}
        <span style={{ flex: 1 }} />
        <div className="seg">
          <button type="button" className={mode === 'edit' ? 'on' : ''} onClick={() => setMode('edit')}>
            <Pencil /> Escrever
          </button>
          <button type="button" className={mode === 'split' ? 'on' : ''} onClick={() => setMode('split')}>
            <Columns2 /> Lado a lado
          </button>
          <button type="button" className={mode === 'preview' ? 'on' : ''} onClick={() => setMode('preview')}>
            <Eye /> Ver
          </button>
        </div>
      </div>
      {mode !== 'preview' && (
        <textarea
          ref={ref}
          value={value}
          placeholder={placeholder}
          style={{ minHeight }}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 's') {
              e.preventDefault()
              onSave?.()
            }
            if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
              e.preventDefault()
              wrap('**')
            }
          }}
        />
      )}
      {mode !== 'edit' && (
        <div className="preview" style={{ minHeight }}>
          {value.trim() ? <Markdown>{value}</Markdown> : <span className="faint">Nada para visualizar ainda.</span>}
        </div>
      )}
    </div>
  )
}
