'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { FolderPlus, ListChecks, X } from 'lucide-react'
import { ClaudeMark } from './ui'
import { useHub } from './HubProvider'

const KEY = 'glhub-onboarding-ok'

/** "Por onde começar": três passos para quem chega ao hub. Pode ser dispensado (fica salvo no navegador). */
export function Onboarding({ examples }: { examples: number }) {
  const { canEdit } = useHub()
  const [hidden, setHidden] = useState(true)
  useEffect(() => setHidden(localStorage.getItem(KEY) === '1'), [])
  if (hidden) return null
  const close = () => {
    localStorage.setItem(KEY, '1')
    setHidden(true)
  }
  const steps = [
    {
      icon: <FolderPlus size={18} />,
      title: canEdit ? 'Crie um projeto' : 'Explore os projetos',
      text: canEdit
        ? 'Dê um nome e uma frase para a ideia. Ela ganha página, link próprio e ícone.'
        : 'Cada ideia tem uma página com visão, etapas, documentos e conversa.',
      href: canEdit ? '/novo' : '/projetos',
      cta: canEdit ? 'Nova ideia' : 'Ver projetos',
    },
    {
      icon: <ListChecks size={18} />,
      title: 'Divida em etapas',
      text: 'Na aba Execução, crie fases (marcos) e tarefas com responsável e prazo. O progresso se calcula sozinho.',
      href: '/guia',
      cta: 'Como planejar',
    },
    {
      icon: <ClaudeMark size={18} />,
      title: 'Peça ajuda ao Claude',
      text: 'No Claude Code, peça "/planejar-projeto nome" ou "/relatorio-hub". Ele atualiza o hub para vocês.',
      href: '/guia',
      cta: 'Guia Claude',
    },
  ]
  return (
    <section className="card onboarding reveal">
      <div className="row between" style={{ alignItems: 'flex-start' }}>
        <div>
          <div className="eyebrow">Por onde começar</div>
          <h2 className="h3" style={{ marginTop: 6, fontSize: 18 }}>
            O hub em três passos
          </h2>
        </div>
        <button className="btn btn-ghost icon-btn" onClick={close} title="Dispensar" aria-label="Dispensar">
          <X size={16} />
        </button>
      </div>
      <ol className="onboarding-steps">
        {steps.map((s, i) => (
          <li key={s.title}>
            <span className="onboarding-num">{i + 1}</span>
            <div className="col" style={{ gap: 6 }}>
              <strong className="row" style={{ gap: 8 }}>
                <span className="muted row">{s.icon}</span>
                {s.title}
              </strong>
              <span className="small muted">{s.text}</span>
              <Link href={s.href} className="small grad-text" style={{ fontWeight: 600, width: 'fit-content' }}>
                {s.cta} →
              </Link>
            </div>
          </li>
        ))}
      </ol>
      {examples > 0 && (
        <p className="tiny muted onboarding-note">
          <span className="chip chip-example">Exemplo</span> {examples === 1 ? 'Um projeto é fictício' : `${examples} projetos são fictícios`} e
          {examples === 1 ? ' serve' : ' servem'} só para mostrar como o hub funciona. Quando quiser, peça ao Claude para removê-los.
        </p>
      )}
    </section>
  )
}
