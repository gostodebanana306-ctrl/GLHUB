'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Download, FileText, Image as ImageIcon, Paperclip, Plus, Trash2, Upload } from 'lucide-react'
import { Avatar } from '../Avatar'
import { useHub } from '../HubProvider'
import { Modal } from '../Modal'
import { MarkdownEditor } from '../MarkdownEditor'
import { deleteFileAction, saveDocAction, uploadFiles } from '@/app/actions'
import type { DocMeta, FileEntry, Project } from '@/lib/types'
import { formatBytes, formatDate } from '@/lib/util'

const TEMPLATES: { label: string; title: string; content: string }[] = [
  { label: 'Em branco', title: '', content: '' },
  {
    label: 'Briefing',
    title: 'Briefing',
    content: '## Contexto\n\n\n## Objetivo\n\n\n## Público\n\n\n## Entregáveis\n\n- [ ] \n\n## Restrições\n\n',
  },
  {
    label: 'Ata de reunião',
    title: `Reunião ${new Date().toLocaleDateString('pt-BR')}`,
    content: '**Presentes:** \n\n## Pauta\n\n1. \n\n## Decisões\n\n- \n\n## Próximos passos\n\n- [ ] @quem — o quê — até quando\n',
  },
  {
    label: 'Decisão (ADR)',
    title: 'Decisão: ',
    content: '## Contexto\n\n\n## Opções consideradas\n\n| Opção | Prós | Contras |\n|---|---|---|\n|  |  |  |\n\n## Decisão\n\n\n## Consequências\n\n',
  },
  {
    label: 'Fluxo visual',
    title: 'Fluxo',
    content: '## Visão geral\n\n```mermaid\nflowchart LR\n  A[Início] --> B{Decisão}\n  B -->|sim| C[Caminho A]\n  B -->|não| D[Caminho B]\n```\n',
  },
]

export function DocsTab({ p, docs, files }: { p: Project; docs: DocMeta[]; files: FileEntry[] }) {
  const { canEdit } = useHub()
  const [creating, setCreating] = useState(false)
  return (
    <div className="col" style={{ gap: 28 }}>
      <section>
        <div className="section-head">
          <div>
            <div className="eyebrow">Documentos</div>
            <div className="small muted">Cada documento tem seu próprio link. Suporta Markdown, tabelas e diagramas.</div>
          </div>
          {canEdit && (
            <button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
              <Plus /> Novo documento
            </button>
          )}
        </div>
        <div className="grid stagger" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
          {docs.map((d) => (
            <Link key={d.slug} href={`/p/${p.slug}/docs/${d.slug}`} className="card hoverable card-pad col" style={{ gap: 10 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  display: 'grid',
                  placeItems: 'center',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                <FileText size={18} />
              </div>
              <strong style={{ fontSize: 15 }}>{d.title}</strong>
              <div className="small muted" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                {d.summary || '—'}
              </div>
              <div className="row tiny faint" style={{ marginTop: 'auto', gap: 8 }}>
                {d.author && <Avatar id={d.author} size="sm" />}
                atualizado em {formatDate(d.updated)}
              </div>
            </Link>
          ))}
          {!docs.length && (
            <div className="card empty" style={{ gridColumn: '1 / -1' }}>
              <FileText />
              Nenhum documento ainda. Briefings, atas, decisões e pesquisas moram aqui.
            </div>
          )}
        </div>
      </section>

      <FilesSection p={p} files={files} />
      {creating && <NewDocModal p={p} onClose={() => setCreating(false)} />}
    </div>
  )
}

function NewDocModal({ p, onClose }: { p: Project; onClose: () => void }) {
  const { run } = useHub()
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [busy, setBusy] = useState(false)
  const save = async () => {
    setBusy(true)
    const r = await run(saveDocAction(p.slug, { title, content }), 'Documento criado')
    setBusy(false)
    if (r.ok && r.data) router.push(`/p/${p.slug}/docs/${r.data}`)
  }
  return (
    <Modal
      wide
      title="Novo documento"
      onClose={onClose}
      footer={
        <>
          <button className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={save} disabled={busy || !title.trim()}>
            Criar documento
          </button>
        </>
      }
    >
      <div className="col" style={{ gap: 14 }}>
        <div className="row-wrap" style={{ gap: 6 }}>
          <span className="tiny faint">Modelos:</span>
          {TEMPLATES.map((t) => (
            <button
              key={t.label}
              className="chip"
              onClick={() => {
                setTitle(t.title)
                setContent(t.content)
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <input className="input" style={{ fontSize: 18, fontWeight: 600 }} placeholder="Título do documento" value={title} autoFocus onChange={(e) => setTitle(e.target.value)} />
        <MarkdownEditor value={content} onChange={setContent} onSave={save} minHeight={340} />
      </div>
    </Modal>
  )
}

const IMG = /\.(png|jpe?g|gif|webp|svg|avif)$/i

function FilesSection({ p, files }: { p: Project; files: FileEntry[] }) {
  const { canEdit, run } = useHub()
  const [over, setOver] = useState(false)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  const upload = async (list: FileList | null) => {
    if (!list?.length) return
    const fd = new FormData()
    for (const f of Array.from(list)) fd.append('files', f)
    setBusy(true)
    await run(uploadFiles(p.slug, fd), list.length > 1 ? `${list.length} arquivos enviados` : 'Arquivo enviado')
    setBusy(false)
  }

  return (
    <section>
      <div className="section-head">
        <div>
          <div className="eyebrow">
            <Paperclip size={13} /> Anexos
          </div>
          <div className="small muted">Imagens, PDFs, planilhas — até 20 MB cada. Ficam em hub/projects/{p.slug}/files.</div>
        </div>
      </div>
      {canEdit && (
        <div
          className={`dropzone ${over ? 'over' : ''}`}
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault()
            setOver(true)
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault()
            setOver(false)
            upload(e.dataTransfer.files)
          }}
        >
          <Upload size={22} style={{ margin: '0 auto 8px' }} />
          {busy ? 'Enviando…' : 'Arraste arquivos aqui ou clique para escolher'}
          <input ref={input} type="file" multiple hidden onChange={(e) => upload(e.target.files)} />
        </div>
      )}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', marginTop: 14 }}>
        {files.map((f) => {
          const href = `${process.env.HUB_BASE_PATH ?? ''}/p/${p.slug}/arquivos/${encodeURIComponent(f.name)}`
          return (
            <div key={f.name} className="card" style={{ overflow: 'hidden' }}>
              <a href={href} target="_blank" rel="noreferrer" style={{ display: 'block', height: 120, background: 'var(--panel-2)' }}>
                {IMG.test(f.name) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={href} alt={f.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ height: '100%', display: 'grid', placeItems: 'center' }} className="faint">
                    {IMG.test(f.name) ? <ImageIcon /> : <span className="mono" style={{ fontSize: 22 }}>.{f.name.split('.').pop()}</span>}
                  </div>
                )}
              </a>
              <div className="row" style={{ padding: '10px 12px', gap: 6 }}>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="small truncate" style={{ fontWeight: 550 }} title={f.name}>
                    {f.name}
                  </div>
                  <div className="tiny faint">{formatBytes(f.size)}</div>
                </div>
                <a className="btn btn-ghost btn-xs icon-btn" href={href} download title="Baixar">
                  <Download />
                </a>
                {canEdit && (
                  <button
                    className="btn btn-ghost btn-xs icon-btn btn-danger"
                    title="Remover"
                    onClick={() => confirm(`Remover ${f.name}?`) && run(deleteFileAction(p.slug, f.name), 'Anexo removido')}
                  >
                    <Trash2 />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {!files.length && !canEdit && <div className="card empty">Nenhum anexo.</div>}
    </section>
  )
}
