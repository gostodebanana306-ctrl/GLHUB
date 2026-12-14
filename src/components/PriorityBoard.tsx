'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { Wand2 } from 'lucide-react'
import { useHub } from './HubProvider'
import { Dropdown } from './fields'
import { PriorityBadge, ProjectIcon } from './ui'
import { updateProject } from '@/app/actions'
import type { CardData } from '@/lib/derive'
import { PRIORITIES, type Priority } from '@/lib/types'
import { clamp } from '@/lib/util'

// 1..5 → 15%..85%: margem para o ícone e o nome não encostarem na borda da matriz.
const toPct = (v: number) => ((v - 1) / 4) * 70 + 15
const fromPct = (pct: number) => clamp(Math.round(((pct - 15) / 70) * 4 + 1), 1, 5)

export function suggestPriority(ice: number): Priority {
  return ice >= 60 ? 'P0' : ice >= 36 ? 'P1' : ice >= 16 ? 'P2' : 'P3'
}

export function PriorityBoard({ cards }: { cards: CardData[] }) {
  const { canEdit, run } = useHub()
  const [showDone, setShowDone] = useState(false)
  const [local, setLocal] = useState<Record<string, { impacto: number; esforco: number }>>({})
  const [drag, setDrag] = useState<{ slug: string; x: number; y: number } | null>(null)
  const box = useRef<HTMLDivElement>(null)

  const visible = cards.filter((c) => showDone || c.status !== 'concluido')
  const pos = (c: CardData) => local[c.slug] ?? c.scores
  const ice = (c: CardData) => {
    const s = { ...c.scores, ...local[c.slug] }
    return s.impacto * s.confianca * (6 - s.esforco)
  }
  const ranked = [...visible].sort((a, b) => ice(b) - ice(a))

  const pointer = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    return { x: clamp(((e.clientX - r.left) / r.width) * 100, 4, 96), y: clamp(((e.clientY - r.top) / r.height) * 100, 4, 96) }
  }

  const drop = async (slug: string, x: number, y: number) => {
    const c = cards.find((k) => k.slug === slug)!
    const esforco = fromPct(x)
    const impacto = fromPct(100 - y)
    setDrag(null)
    if (esforco === pos(c).esforco && impacto === pos(c).impacto) return
    setLocal((l) => ({ ...l, [slug]: { impacto, esforco } }))
    await run(updateProject(slug, { scores: { ...c.scores, impacto, esforco } }), `${c.title}: impacto ${impacto}, esforço ${esforco}`)
  }

  return (
    <div className="grid g-main gap-lg" style={{ gridTemplateColumns: 'minmax(0, 1fr) 400px' }}>
      <div className="col" style={{ gap: 12 }}>
        <div
          ref={box}
          className="matrix card"
          onPointerMove={(e) => drag && setDrag({ ...drag, ...pointer(e) })}
          onPointerUp={() => drag && drop(drag.slug, drag.x, drag.y)}
          onPointerLeave={() => drag && drop(drag.slug, drag.x, drag.y)}
        >
          <div className="q q1">
            <h4 style={{ color: 'var(--good)' }}>⚡ Vitórias rápidas</h4>
            <p>Alto impacto, pouco esforço — faça já</p>
          </div>
          <div className="q q2">
            <h4 style={{ color: 'var(--accent)' }}>🚀 Grandes apostas</h4>
            <p>Alto impacto, muito esforço — planeje bem</p>
          </div>
          <div className="q q3">
            <h4 style={{ color: 'var(--warn)' }}>🧩 Preenchimentos</h4>
            <p>Leves e de baixo impacto — nas brechas</p>
          </div>
          <div className="q q4">
            <h4 style={{ color: 'var(--bad)' }}>🕳️ Ralos de energia</h4>
            <p>Muito esforço, pouco retorno — repense</p>
          </div>
          <div className="axis-x" />
          <div className="axis-y" />
          <span className="axis-label" style={{ left: '50%', bottom: 6, transform: 'translateX(-50%)' }}>
            esforço →
          </span>
          <span className="axis-label" style={{ left: 4, top: '50%', transform: 'rotate(-90deg) translateX(50%)', transformOrigin: 'left top' }}>
            impacto →
          </span>
          {visible.map((c) => {
            const isDrag = drag?.slug === c.slug
            const x = isDrag ? drag.x : toPct(pos(c).esforco)
            const y = isDrag ? drag.y : 100 - toPct(pos(c).impacto)
            const size = 26 + c.scores.confianca * 6
            return (
              <div
                key={c.slug}
                className={`mdot ${isDrag ? 'drag' : ''}`}
                style={{ left: `${x}%`, top: `${y}%`, cursor: canEdit ? undefined : 'default' }}
                onPointerDown={(e) => {
                  if (!canEdit) return
                  e.preventDefault()
                  setDrag({ slug: c.slug, ...pointer(e) })
                }}
                title={`${c.title} · ICE ${ice(c)}`}
              >
                <ProjectIcon slug={c.slug} icon={c.icon} size={size} />
                <span className="mlabel">{c.title}</span>
              </div>
            )
          })}
        </div>
        <label className="row tiny muted" style={{ gap: 6, cursor: 'pointer' }}>
          <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Mostrar projetos concluídos
        </label>
      </div>

      <div className="card" style={{ alignSelf: 'start' }}>
        <div className="card-head">
          <div>
            <h3 className="h3">Ranking sugerido</h3>
            <div className="tiny faint">Nota ICE = impacto × confiança × facilidade (quanto maior, antes)</div>
          </div>
        </div>
        <div className="card-body col" style={{ gap: 2 }}>
          {ranked.map((c, i) => {
            const score = ice(c)
            const sug = suggestPriority(score)
            return (
              <div key={c.slug} className="task" style={{ padding: '9px 6px' }}>
                <span className="mono faint" style={{ width: 18, textAlign: 'right' }}>
                  {i + 1}
                </span>
                <ProjectIcon slug={c.slug} icon={c.icon} size={30} />
                <Link href={`/p/${c.slug}`} className="grow" style={{ minWidth: 0 }}>
                  <div className="small truncate" style={{ fontWeight: 600 }}>
                    {c.title}
                  </div>
                  <div className="row" style={{ gap: 6, marginTop: 3 }}>
                    <div style={{ width: 70, height: 4, borderRadius: 4, background: 'var(--panel-2)' }}>
                      <div style={{ width: `${(score / 125) * 100}%`, height: '100%', borderRadius: 4, background: 'var(--grad)' }} />
                    </div>
                    <span className="tiny mono faint">{score}</span>
                  </div>
                </Link>
                {canEdit && sug !== c.priority && (
                  <button
                    className="btn btn-ghost btn-xs"
                    title={`Sugestão pelo ICE: ${sug}`}
                    onClick={() => run(updateProject(c.slug, { priority: sug }), `${c.title} → ${sug}`)}
                  >
                    <Wand2 /> {sug}
                  </button>
                )}
                <Dropdown
                  value={c.priority}
                  disabled={!canEdit}
                  align="right"
                  onChange={(v) => run(updateProject(c.slug, { priority: v }), `${c.title} → ${v}`)}
                  options={PRIORITIES.map((v) => ({ value: v, label: <PriorityBadge priority={v} full /> }))}
                  trigger={<PriorityBadge priority={c.priority} />}
                />
              </div>
            )
          })}
        </div>
        <div className="card-body" style={{ paddingTop: 0 }}>
          <div className="tiny faint">
            O ícone de varinha mostra a prioridade que a nota sugere (≥60 P0 · ≥36 P1 · ≥16 P2), quando ela difere da atual. A decisão final é sempre do grupo.
          </div>
        </div>
      </div>
    </div>
  )
}
