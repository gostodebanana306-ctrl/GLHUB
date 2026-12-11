'use client'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, FileText, Link2, Pencil, Trash2 } from 'lucide-react'
import { Avatar, MemberName } from './Avatar'
import { useHub } from './HubProvider'
import { Markdown } from './Markdown'
import { MarkdownEditor } from './MarkdownEditor'
import { ProjectIcon } from './ui'
import { deleteDocAction, saveDocAction } from '@/app/actions'
import type { Doc, DocMeta, IconSpec } from '@/lib/types'
import { formatDate } from '@/lib/util'

export function DocView({
  project,
  doc,
  siblings,
  url,
}: {
  project: { slug: string; title: string; icon: IconSpec }
  doc: Doc
  siblings: DocMeta[]
  url: string
}) {
  const { canEdit, run, toast } = useHub()
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(doc.title)
  const [content, setContent] = useState(doc.content)

  const save = async () => {
    const r = await run(saveDocAction(project.slug, { slug: doc.slug, title, content }), 'Documento salvo')
    if (r.ok) setEditing(false)
  }
  const toc = doc.content
    .split('\n')
    .filter((l) => /^#{1,3} /.test(l))
    .map((l) => ({ level: l.match(/^#+/)![0].length, text: l.replace(/^#+ /, '') }))

  return (
    <div className="col" style={{ gap: 22 }}>
      <div className="row-wrap between">
        <Link href={`/p/${project.slug}?aba=docs`} className="btn btn-ghost btn-sm">
          <ArrowLeft /> <ProjectIcon slug={project.slug} icon={project.icon} size={18} /> {project.title}
        </Link>
        <div className="row" style={{ gap: 8 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={async () => {
              await navigator.clipboard.writeText(url)
              toast('Link copiado')
            }}
          >
            <Link2 /> Copiar link
          </button>
          {canEdit && !editing && (
            <>
              <button
                className="btn btn-ghost btn-sm btn-danger"
                onClick={async () => {
                  if (!confirm(`Remover o documento "${doc.title}"?`)) return
                  const r = await run(deleteDocAction(project.slug, doc.slug), 'Documento removido')
                  if (r.ok) router.push(`/p/${project.slug}?aba=docs`)
                }}
              >
                <Trash2 />
              </button>
              <button className="btn btn-sm btn-primary" onClick={() => setEditing(true)}>
                <Pencil /> Editar
              </button>
            </>
          )}
        </div>
      </div>

      {editing ? (
        <div className="col" style={{ gap: 12 }}>
          <input className="input" style={{ fontSize: 22, fontWeight: 650 }} value={title} onChange={(e) => setTitle(e.target.value)} />
          <MarkdownEditor value={content} onChange={setContent} onSave={save} minHeight={560} />
          <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <button
              className="btn"
              onClick={() => {
                setTitle(doc.title)
                setContent(doc.content)
                setEditing(false)
              }}
            >
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={save}>
              Salvar
            </button>
          </div>
        </div>
      ) : (
        <div className="grid g-main gap-lg">
          <article className="card reveal" style={{ padding: '40px 48px' }}>
            <div className="eyebrow">
              <FileText size={13} /> Documento
            </div>
            <h1 className="display h1" style={{ margin: '12px 0 14px' }}>
              {doc.title}
            </h1>
            <div className="row small muted" style={{ gap: 8, marginBottom: 28 }}>
              {doc.author && <Avatar id={doc.author} size="sm" />}
              {doc.author && <MemberName id={doc.author} />}
              <span className="faint">· atualizado em {formatDate(doc.updated, true)}</span>
            </div>
            <Markdown>{doc.content}</Markdown>
          </article>
          <aside className="col" style={{ gap: 18, position: 'sticky', top: 90, alignSelf: 'start' }}>
            {toc.length > 1 && (
              <div className="card card-pad">
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  Neste documento
                </div>
                {toc.map((t, i) => (
                  <div key={i} className="small muted" style={{ paddingLeft: (t.level - 1) * 12, padding: '3px 0' }}>
                    {t.text}
                  </div>
                ))}
              </div>
            )}
            {siblings.length > 0 && (
              <div className="card card-pad">
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  Outros documentos
                </div>
                {siblings.map((s) => (
                  <Link key={s.slug} href={`/p/${project.slug}/docs/${s.slug}`} className="task" style={{ padding: '7px 8px' }}>
                    <FileText size={14} className="faint" />
                    <span className="small grow truncate">{s.title}</span>
                  </Link>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
