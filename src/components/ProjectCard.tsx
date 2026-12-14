import Link from 'next/link'
import { Layers, ListChecks } from 'lucide-react'
import { AvatarStack } from './Avatar'
import { Bar, DueLabel, HealthChip, PriorityBadge, ProjectIcon, projectAccent, StatusBadge } from './ui'
import type { CardData } from '@/lib/derive'

export function ProjectCard({ p }: { p: CardData }) {
  const accent = projectAccent(p.slug, p.icon)
  return (
    <Link href={`/p/${p.slug}`} className="card hoverable pcard" style={{ display: 'flex' }}>
      <div className="pcard-wash" style={{ background: `linear-gradient(135deg, ${accent.a}, ${accent.b})` }} />
      <div className="pcard-top">
        <ProjectIcon slug={p.slug} icon={p.icon} size={52} halo />
        <div className="grow">
          <div className="row between" style={{ alignItems: 'flex-start' }}>
            <div className="pcard-title">{p.title}</div>
            <PriorityBadge priority={p.priority} full />
          </div>
          <div className="pcard-tag" style={{ marginTop: 4 }}>
            {p.tagline || <span className="faint">Sem descrição curta</span>}
          </div>
        </div>
      </div>
      <div className="row-wrap">
        <StatusBadge status={p.status} />
        {/* Só sinaliza quando precisa de atenção; "saudável" e "entregue" já ficam claros pelo estágio. */}
        {(p.health.level === 'atencao' || p.health.level === 'risco') && <HealthChip {...p.health} />}
        {p.tags.includes('exemplo') && (
          <span className="chip chip-example" title="Projeto de exemplo, criado para mostrar como o hub funciona">
            Exemplo
          </span>
        )}
      </div>
      <div className="col" style={{ gap: 7 }}>
        <div className="row between tiny">
          <span className="muted row" style={{ gap: 6 }}>
            <Layers size={13} />
            {p.phase ? p.phase : p.phasesTotal ? 'Todas as fases concluídas' : 'Sem fases ainda'}
          </span>
          <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{p.progress}%</strong>
        </div>
        <Bar value={p.progress} color={`linear-gradient(90deg, ${accent.a}, ${accent.c})`} />
      </div>
      <div className="pcard-foot">
        <AvatarStack ids={p.members} size="sm" />
        <div className="row" style={{ gap: 12 }}>
          {p.tasks.total > 0 && (
            <span className="tiny muted row" style={{ gap: 5 }}>
              <ListChecks size={13} />
              {p.tasks.done}/{p.tasks.total}
            </span>
          )}
          {p.status !== 'concluido' && p.due && <DueLabel due={p.due} />}
        </div>
      </div>
    </Link>
  )
}
