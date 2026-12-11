'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Compass, Pencil, Plus, Quote, Target, Trash2 } from 'lucide-react'
import { useHub } from './HubProvider'
import { Markdown } from './Markdown'
import { Bar, ProjectIcon } from './ui'
import { saveStrategyAction } from '@/app/actions'
import type { CardData } from '@/lib/derive'
import { krProgress } from '@/lib/derive'
import type { Strategy } from '@/lib/types'
import { slugify, uid } from '@/lib/util'

const PALETTE = ['#8b7cff', '#34d399', '#f472b6', '#fbbf24', '#3ec7e0', '#fb923c', '#a3e635']

export function StrategyView({ strategy, cards }: { strategy: Strategy; cards: CardData[] }) {
  const { canEdit } = useHub()
  const [editing, setEditing] = useState(false)
  if (editing) return <StrategyEditor strategy={strategy} onDone={() => setEditing(false)} />
  const orphan = cards.filter((c) => !c.pillar || !strategy.pillars.some((p) => p.id === c.pillar))

  return (
    <div className="col" style={{ gap: 26 }}>
      <section className="card hero glow-border reveal" style={{ textAlign: 'center', padding: '48px 34px' }}>
        <div
          className="hero-bg"
          style={{ background: 'radial-gradient(500px 260px at 50% 0%, rgba(139,124,255,.22), transparent 70%)' }}
        />
        <div className="eyebrow" style={{ justifyContent: 'center' }}>
          <Compass size={13} /> Nossa visão
        </div>
        <h1 className="display" style={{ fontSize: 'clamp(30px, 3.6vw, 48px)', maxWidth: 900, margin: '16px auto 0' }}>
          {strategy.vision}
        </h1>
        {strategy.mission && (
          <p className="lead" style={{ margin: '16px auto 0' }}>
            {strategy.mission}
          </p>
        )}
        {canEdit && (
          <button className="btn btn-sm" style={{ marginTop: 22 }} onClick={() => setEditing(true)}>
            <Pencil /> Editar estratégia
          </button>
        )}
      </section>

      <section>
        <div className="section-head">
          <div>
            <div className="eyebrow">Pilares</div>
            <h2 className="h2" style={{ marginTop: 4 }}>
              Onde concentramos nossa energia
            </h2>
          </div>
        </div>
        <div className="grid stagger" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))' }}>
          {strategy.pillars.map((pl, i) => {
            const color = pl.color ?? PALETTE[i % PALETTE.length]
            const ps = cards.filter((c) => c.pillar === pl.id)
            const active = ps.filter((c) => c.status !== 'concluido' && c.status !== 'pausado')
            const avg = ps.length ? Math.round(ps.reduce((s, c) => s + c.progress, 0) / ps.length) : 0
            return (
              <div key={pl.id} className="card card-pad col" style={{ gap: 12, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 3, background: color, boxShadow: `0 0 24px ${color}` }} />
                <div className="row between">
                  <span className="mono tiny" style={{ color }}>
                    0{i + 1}
                  </span>
                  <span className="tiny faint">
                    {active.length} ativo{active.length === 1 ? '' : 's'} · {ps.length} no total
                  </span>
                </div>
                <h3 className="h3" style={{ fontSize: 17 }}>
                  {pl.title}
                </h3>
                <p className="small muted" style={{ margin: 0 }}>
                  {pl.description}
                </p>
                <div className="col" style={{ gap: 6, marginTop: 'auto' }}>
                  {ps.map((c) => (
                    <Link key={c.slug} href={`/p/${c.slug}`} className="row small" style={{ gap: 8 }}>
                      <ProjectIcon slug={c.slug} icon={c.icon} size={20} />
                      <span className="grow truncate">{c.title}</span>
                      <span className="tiny mono faint">{c.progress}%</span>
                    </Link>
                  ))}
                  {!ps.length && <span className="tiny faint">Nenhum projeto neste pilar ainda.</span>}
                </div>
                {ps.length > 0 && <Bar value={avg} height={4} color={color} />}
              </div>
            )
          })}
        </div>
        {orphan.length > 0 && (
          <div className="row-wrap small muted" style={{ marginTop: 14, gap: 8 }}>
            Sem pilar:
            {orphan.map((c) => (
              <Link key={c.slug} href={`/p/${c.slug}`} className="chip">
                <ProjectIcon slug={c.slug} icon={c.icon} size={14} /> {c.title}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="grid g2 gap-lg">
        <div className="card card-pad">
          <h3 className="h3 row" style={{ gap: 8 }}>
            <Target size={16} className="muted" /> Objetivos do grupo
          </h3>
          <div className="col" style={{ gap: 22, marginTop: 18 }}>
            {strategy.objectives.map((o) => (
              <div key={o.id} className="col" style={{ gap: 10 }}>
                <strong>{o.title}</strong>
                {o.key_results.map((kr) => {
                  const v = krProgress(kr.current, kr.target)
                  return (
                    <div key={kr.id} className="col" style={{ gap: 5 }}>
                      <div className="row between small">
                        <span className="muted">{kr.title}</span>
                        <span className="mono">
                          {kr.current}/{kr.target} {kr.unit}
                        </span>
                      </div>
                      <Bar value={v} color={v >= 100 ? 'var(--good)' : undefined} />
                    </div>
                  )
                })}
              </div>
            ))}
            {!strategy.objectives.length && <div className="small faint">Nenhum objetivo definido.</div>}
          </div>
        </div>
        <div className="card card-pad">
          <h3 className="h3 row" style={{ gap: 8 }}>
            <Quote size={16} className="muted" /> Princípios
          </h3>
          <div className="col" style={{ gap: 12, marginTop: 18 }}>
            {strategy.principles.map((pr, i) => (
              <div key={i} className="row" style={{ gap: 14, alignItems: 'flex-start' }}>
                <span className="italic-serif grad-text" style={{ fontSize: 26, lineHeight: 1, width: 26 }}>
                  {i + 1}
                </span>
                <span style={{ paddingTop: 3 }}>{pr}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {strategy.body.trim() && (
        <section className="card" style={{ padding: '28px 32px' }}>
          <Markdown>{strategy.body}</Markdown>
        </section>
      )}
    </div>
  )
}

function StrategyEditor({ strategy, onDone }: { strategy: Strategy; onDone: () => void }) {
  const { run } = useHub()
  const [s, setS] = useState<Strategy>(structuredClone(strategy))
  const set = (fn: (d: Strategy) => void) => {
    const d = structuredClone(s)
    fn(d)
    setS(d)
  }
  const save = async () => {
    const r = await run(saveStrategyAction(s), 'Estratégia salva')
    if (r.ok) onDone()
  }
  return (
    <div className="col" style={{ gap: 18 }}>
      <div className="row between">
        <h1 className="display h1">Editar estratégia</h1>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn" onClick={onDone}>
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={save}>
            Salvar
          </button>
        </div>
      </div>
      <div className="card card-pad col" style={{ gap: 14 }}>
        <div className="field">
          <label className="label">Visão</label>
          <textarea className="textarea" rows={2} value={s.vision} onChange={(e) => set((d) => (d.vision = e.target.value))} />
        </div>
        <div className="field">
          <label className="label">Missão</label>
          <textarea className="textarea" rows={2} value={s.mission ?? ''} onChange={(e) => set((d) => (d.mission = e.target.value))} />
        </div>
      </div>
      <div className="card card-pad col" style={{ gap: 12 }}>
        <h3 className="h3">Pilares</h3>
        {s.pillars.map((p, i) => (
          <div key={i} className="row" style={{ gap: 8 }}>
            <input type="color" value={p.color ?? PALETTE[i % PALETTE.length]} onChange={(e) => set((d) => (d.pillars[i].color = e.target.value))} style={{ width: 38, height: 38, border: 0, background: 'none' }} />
            <input
              className="input"
              style={{ width: 240 }}
              placeholder="Título"
              value={p.title}
              onChange={(e) =>
                set((d) => {
                  d.pillars[i].title = e.target.value
                  if (!strategy.pillars.some((x) => x.id === p.id)) d.pillars[i].id = slugify(e.target.value)
                })
              }
            />
            <input className="input" placeholder="Descrição" value={p.description ?? ''} onChange={(e) => set((d) => (d.pillars[i].description = e.target.value))} />
            <span className="mono tiny faint" style={{ width: 110 }} title="id usado nos projetos (campo pillar)">
              {p.id}
            </span>
            <button className="btn btn-ghost icon-btn" onClick={() => set((d) => d.pillars.splice(i, 1))}>
              <Trash2 size={15} />
            </button>
          </div>
        ))}
        <button className="btn btn-sm" style={{ width: 'fit-content' }} onClick={() => set((d) => d.pillars.push({ id: uid('pl-'), title: '', color: PALETTE[d.pillars.length % PALETTE.length] }))}>
          <Plus /> Pilar
        </button>
      </div>
      <div className="card card-pad col" style={{ gap: 12 }}>
        <h3 className="h3">Objetivos e resultados-chave</h3>
        {s.objectives.map((o, oi) => (
          <div key={o.id} className="col" style={{ gap: 8, padding: 12, borderRadius: 12, background: 'var(--panel-2)' }}>
            <div className="row" style={{ gap: 6 }}>
              <input className="input" value={o.title} placeholder="Objetivo" onChange={(e) => set((d) => (d.objectives[oi].title = e.target.value))} />
              <button className="btn btn-ghost icon-btn" onClick={() => set((d) => d.objectives.splice(oi, 1))}>
                <Trash2 size={15} />
              </button>
            </div>
            {o.key_results.map((kr, ki) => (
              <div key={kr.id} className="row" style={{ gap: 6 }}>
                <input className="input" value={kr.title} placeholder="Resultado-chave" onChange={(e) => set((d) => (d.objectives[oi].key_results[ki].title = e.target.value))} />
                <input className="input mono" type="number" style={{ width: 80 }} value={kr.current} onChange={(e) => set((d) => (d.objectives[oi].key_results[ki].current = Number(e.target.value)))} />
                <span className="faint">/</span>
                <input className="input mono" type="number" style={{ width: 80 }} value={kr.target} onChange={(e) => set((d) => (d.objectives[oi].key_results[ki].target = Number(e.target.value)))} />
                <input className="input" style={{ width: 100 }} placeholder="unidade" value={kr.unit ?? ''} onChange={(e) => set((d) => (d.objectives[oi].key_results[ki].unit = e.target.value || undefined))} />
                <button className="btn btn-ghost icon-btn" onClick={() => set((d) => d.objectives[oi].key_results.splice(ki, 1))}>
                  ×
                </button>
              </div>
            ))}
            <button className="btn btn-xs" style={{ width: 'fit-content' }} onClick={() => set((d) => d.objectives[oi].key_results.push({ id: uid('kr-'), title: '', current: 0, target: 100 }))}>
              <Plus /> Resultado-chave
            </button>
          </div>
        ))}
        <button className="btn btn-sm" style={{ width: 'fit-content' }} onClick={() => set((d) => d.objectives.push({ id: uid('o-'), title: '', key_results: [] }))}>
          <Plus /> Objetivo
        </button>
      </div>
      <div className="card card-pad col" style={{ gap: 10 }}>
        <h3 className="h3">Princípios</h3>
        {s.principles.map((pr, i) => (
          <div key={i} className="row" style={{ gap: 6 }}>
            <input className="input" value={pr} onChange={(e) => set((d) => (d.principles[i] = e.target.value))} />
            <button className="btn btn-ghost icon-btn" onClick={() => set((d) => d.principles.splice(i, 1))}>
              ×
            </button>
          </div>
        ))}
        <button className="btn btn-sm" style={{ width: 'fit-content' }} onClick={() => set((d) => d.principles.push(''))}>
          <Plus /> Princípio
        </button>
      </div>
      <div className="card card-pad col" style={{ gap: 10 }}>
        <h3 className="h3">Notas (Markdown)</h3>
        <textarea className="textarea mono" rows={10} value={s.body} onChange={(e) => set((d) => (d.body = e.target.value))} />
      </div>
    </div>
  )
}
