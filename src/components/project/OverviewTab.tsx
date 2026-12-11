'use client'
import { useState } from 'react'
import { ExternalLink, Pencil, Plus, ShieldAlert, Target, Trash2, Gauge } from 'lucide-react'
import { useHub } from '../HubProvider'
import { Markdown } from '../Markdown'
import { MarkdownEditor } from '../MarkdownEditor'
import { Bar } from '../ui'
import { saveBody, saveObjectives, saveRisks, updateProject } from '@/app/actions'
import { iceScore, krProgress } from '@/lib/derive'
import { LEVELS, type Level, type Objective, type Project, type Risk } from '@/lib/types'
import { LEVEL_META, uid } from '@/lib/util'

export function OverviewTab({ p }: { p: Project }) {
  return (
    <div className="grid g-main gap-lg">
      <Description p={p} />
      <div className="col" style={{ gap: 18 }}>
        <ScoresCard p={p} />
        <ObjectivesCard p={p} />
        <RisksCard p={p} />
        {p.links.length > 0 && (
          <div className="card card-pad">
            <h3 className="h3">Links</h3>
            <div className="col" style={{ gap: 6, marginTop: 12 }}>
              {p.links.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noreferrer" className="task" style={{ padding: '8px 10px' }}>
                  <ExternalLink size={15} className="muted" />
                  <span className="grow truncate">{l.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function Description({ p }: { p: Project }) {
  const { canEdit, run } = useHub()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(p.body)
  const save = async () => {
    const r = await run(saveBody(p.slug, draft), 'Descrição salva')
    if (r.ok) setEditing(false)
  }
  if (editing)
    return (
      <div className="col" style={{ gap: 12 }}>
        <MarkdownEditor value={draft} onChange={setDraft} onSave={save} minHeight={520} />
        <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
          <span className="tiny faint" style={{ marginRight: 'auto' }}>
            ⌘/Ctrl + S para salvar · diagramas com ```mermaid
          </span>
          <button
            className="btn"
            onClick={() => {
              setDraft(p.body)
              setEditing(false)
            }}
          >
            Cancelar
          </button>
          <button className="btn btn-primary" onClick={save}>
            Salvar descrição
          </button>
        </div>
      </div>
    )
  return (
    <div className="card card-pad" style={{ padding: '28px 32px' }}>
      <div className="row between" style={{ marginBottom: 6 }}>
        <div className="eyebrow">Sobre o projeto</div>
        {canEdit && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDraft(p.body)
              setEditing(true)
            }}
          >
            <Pencil /> Editar
          </button>
        )}
      </div>
      {p.body.trim() ? <Markdown>{p.body}</Markdown> : <div className="empty">Ainda sem descrição. Conte a ideia!</div>}
    </div>
  )
}

function ScoresCard({ p }: { p: Project }) {
  const { canEdit, run } = useHub()
  const [s, setS] = useState(p.scores)
  const dirty = s.impacto !== p.scores.impacto || s.esforco !== p.scores.esforco || s.confianca !== p.scores.confianca
  const ice = iceScore({ ...p, scores: s })
  const rows: { k: keyof typeof s; label: string; hint: string }[] = [
    { k: 'impacto', label: 'Impacto', hint: 'Quanto isso move o grupo?' },
    { k: 'esforco', label: 'Esforço', hint: 'Quanto trabalho exige?' },
    { k: 'confianca', label: 'Confiança', hint: 'Quão certos estamos?' },
  ]
  return (
    <div className="card card-pad">
      <div className="row between">
        <h3 className="h3 row" style={{ gap: 8 }}>
          <Gauge size={16} className="muted" /> Pontuação
        </h3>
        <span className="mono small" title="ICE = Impacto × Confiança × (6 − Esforço)">
          ICE <strong className="grad-text" style={{ fontSize: 18 }}>{ice}</strong>
          <span className="faint">/125</span>
        </span>
      </div>
      <div className="col" style={{ gap: 12, marginTop: 14 }}>
        {rows.map((r) => (
          <div key={r.k}>
            <div className="row between small">
              <span title={r.hint}>{r.label}</span>
              <span className="row" style={{ gap: 3 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    disabled={!canEdit}
                    onClick={() => setS({ ...s, [r.k]: n })}
                    title={`${n}`}
                    style={{
                      width: 22,
                      height: 8,
                      borderRadius: 4,
                      border: 0,
                      padding: 0,
                      cursor: canEdit ? 'pointer' : 'default',
                      background: n <= s[r.k] ? (r.k === 'esforco' ? 'var(--accent-3)' : 'var(--accent)') : 'var(--panel-2)',
                      transition: 'background .2s',
                    }}
                  />
                ))}
              </span>
            </div>
          </div>
        ))}
      </div>
      {dirty && (
        <div className="row" style={{ justifyContent: 'flex-end', gap: 8, marginTop: 14 }}>
          <button className="btn btn-sm" onClick={() => setS(p.scores)}>
            Desfazer
          </button>
          <button className="btn btn-sm btn-primary" onClick={() => run(updateProject(p.slug, { scores: s }), 'Pontuação salva')}>
            Salvar
          </button>
        </div>
      )}
    </div>
  )
}

function ObjectivesCard({ p }: { p: Project }) {
  const { canEdit, run } = useHub()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Objective[]>(p.objectives)
  const start = () => {
    setDraft(structuredClone(p.objectives))
    setEditing(true)
  }
  const save = async () => {
    const r = await run(saveObjectives(p.slug, draft), 'Objetivos salvos')
    if (r.ok) setEditing(false)
  }
  const upd = (oi: number, fn: (o: Objective) => void) => {
    const next = structuredClone(draft)
    fn(next[oi])
    setDraft(next)
  }
  return (
    <div className="card card-pad">
      <div className="row between">
        <h3 className="h3 row" style={{ gap: 8 }}>
          <Target size={16} className="muted" /> Objetivos & resultados
        </h3>
        {canEdit && !editing && (
          <button className="btn btn-ghost btn-xs" onClick={start}>
            <Pencil /> Editar
          </button>
        )}
      </div>
      {!editing && (
        <div className="col" style={{ gap: 18, marginTop: 14 }}>
          {p.objectives.map((o) => (
            <div key={o.id} className="col" style={{ gap: 10 }}>
              <strong style={{ fontSize: 14 }}>{o.title}</strong>
              {o.key_results.map((kr) => {
                const v = krProgress(kr.current, kr.target)
                return (
                  <div key={kr.id} className="col" style={{ gap: 5 }}>
                    <div className="row between tiny">
                      <span className="muted">{kr.title}</span>
                      <span className="mono" style={{ color: v >= 100 ? 'var(--good)' : undefined }}>
                        {kr.current}/{kr.target} {kr.unit}
                      </span>
                    </div>
                    <Bar value={v} height={5} color={v >= 100 ? 'var(--good)' : undefined} />
                  </div>
                )
              })}
            </div>
          ))}
          {!p.objectives.length && <div className="small faint">Nenhum objetivo definido. O que significa sucesso aqui?</div>}
        </div>
      )}
      {editing && (
        <div className="col" style={{ gap: 16, marginTop: 14 }}>
          {draft.map((o, oi) => (
            <div key={o.id} className="col" style={{ gap: 8, padding: 12, borderRadius: 12, background: 'var(--panel-2)' }}>
              <div className="row" style={{ gap: 6 }}>
                <input className="input" value={o.title} placeholder="Objetivo" onChange={(e) => upd(oi, (x) => (x.title = e.target.value))} />
                <button className="btn btn-ghost icon-btn" onClick={() => setDraft(draft.filter((_, i) => i !== oi))}>
                  <Trash2 size={15} />
                </button>
              </div>
              {o.key_results.map((kr, ki) => (
                <div key={kr.id} className="row" style={{ gap: 6 }}>
                  <input className="input" style={{ fontSize: 13 }} value={kr.title} placeholder="Resultado-chave" onChange={(e) => upd(oi, (x) => (x.key_results[ki].title = e.target.value))} />
                  <input className="input mono" style={{ width: 64 }} type="number" value={kr.current} onChange={(e) => upd(oi, (x) => (x.key_results[ki].current = Number(e.target.value)))} title="Atual" />
                  <span className="faint">/</span>
                  <input className="input mono" style={{ width: 64 }} type="number" value={kr.target} onChange={(e) => upd(oi, (x) => (x.key_results[ki].target = Number(e.target.value)))} title="Meta" />
                  <input className="input" style={{ width: 70 }} value={kr.unit ?? ''} placeholder="un." onChange={(e) => upd(oi, (x) => (x.key_results[ki].unit = e.target.value || undefined))} />
                  <button className="btn btn-ghost icon-btn" onClick={() => upd(oi, (x) => x.key_results.splice(ki, 1))}>
                    ×
                  </button>
                </div>
              ))}
              <button
                className="btn btn-xs"
                style={{ width: 'fit-content' }}
                onClick={() => upd(oi, (x) => x.key_results.push({ id: uid('kr-'), title: '', current: 0, target: 100 }))}
              >
                <Plus /> Resultado-chave
              </button>
            </div>
          ))}
          <button className="btn btn-sm" onClick={() => setDraft([...draft, { id: uid('o-'), title: '', key_results: [] }])}>
            <Plus /> Novo objetivo
          </button>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-sm" onClick={() => setEditing(false)}>
              Cancelar
            </button>
            <button className="btn btn-sm btn-primary" onClick={save}>
              Salvar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const RISK_COLORS = ['', 'var(--good)', 'var(--good)', 'var(--warn)', 'var(--warn)', 'var(--warn)', 'var(--bad)', 'var(--bad)', 'var(--bad)', 'var(--bad)']

function RisksCard({ p }: { p: Project }) {
  const { canEdit, run } = useHub()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Risk[]>(p.risks)
  const save = async () => {
    const r = await run(saveRisks(p.slug, draft), 'Riscos salvos')
    if (r.ok) setEditing(false)
  }
  const upd = (i: number, patch: Partial<Risk>) => setDraft(draft.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const sorted = [...p.risks].sort(
    (a, b) =>
      (a.status === 'mitigado' ? 1 : 0) - (b.status === 'mitigado' ? 1 : 0) ||
      LEVEL_META[b.impact].value * LEVEL_META[b.probability].value - LEVEL_META[a.impact].value * LEVEL_META[a.probability].value,
  )
  return (
    <div className="card card-pad">
      <div className="row between">
        <h3 className="h3 row" style={{ gap: 8 }}>
          <ShieldAlert size={16} className="muted" /> Riscos
        </h3>
        {canEdit && !editing && (
          <button
            className="btn btn-ghost btn-xs"
            onClick={() => {
              setDraft(structuredClone(p.risks))
              setEditing(true)
            }}
          >
            <Pencil /> Editar
          </button>
        )}
      </div>
      {!editing && (
        <div className="col" style={{ gap: 10, marginTop: 14 }}>
          {sorted.map((r) => {
            const sev = LEVEL_META[r.impact].value * LEVEL_META[r.probability].value
            const done = r.status === 'mitigado'
            return (
              <div key={r.id} className="row" style={{ gap: 12, alignItems: 'flex-start', opacity: done ? 0.55 : 1 }}>
                <span
                  title={`Impacto ${LEVEL_META[r.impact].label} · Probabilidade ${LEVEL_META[r.probability].label}`}
                  style={{
                    flex: 'none',
                    width: 30,
                    height: 30,
                    borderRadius: 9,
                    display: 'grid',
                    placeItems: 'center',
                    fontWeight: 700,
                    fontSize: 12,
                    background: `color-mix(in srgb, ${RISK_COLORS[sev]} 18%, transparent)`,
                    color: RISK_COLORS[sev],
                  }}
                >
                  {sev}
                </span>
                <div className="grow">
                  <div className="small" style={{ fontWeight: 600, textDecoration: done ? 'line-through' : undefined }}>
                    {r.title}
                  </div>
                  {r.mitigation && <div className="tiny muted">↳ {r.mitigation}</div>}
                </div>
              </div>
            )
          })}
          {!p.risks.length && <div className="small faint">Nenhum risco mapeado. O que pode dar errado?</div>}
        </div>
      )}
      {editing && (
        <div className="col" style={{ gap: 12, marginTop: 14 }}>
          {draft.map((r, i) => (
            <div key={r.id} className="col" style={{ gap: 8, padding: 12, borderRadius: 12, background: 'var(--panel-2)' }}>
              <div className="row" style={{ gap: 6 }}>
                <input className="input" value={r.title} placeholder="Risco" onChange={(e) => upd(i, { title: e.target.value })} />
                <button className="btn btn-ghost icon-btn" onClick={() => setDraft(draft.filter((_, j) => j !== i))}>
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <LevelSelect label="Impacto" value={r.impact} onChange={(v) => upd(i, { impact: v })} />
                <LevelSelect label="Prob." value={r.probability} onChange={(v) => upd(i, { probability: v })} />
                <select className="select" value={r.status} onChange={(e) => upd(i, { status: e.target.value as Risk['status'] })}>
                  <option value="aberto">Aberto</option>
                  <option value="mitigado">Mitigado</option>
                </select>
              </div>
              <input className="input" style={{ fontSize: 13 }} value={r.mitigation ?? ''} placeholder="Como mitigar?" onChange={(e) => upd(i, { mitigation: e.target.value })} />
            </div>
          ))}
          <button
            className="btn btn-sm"
            onClick={() => setDraft([...draft, { id: uid('r-'), title: '', impact: 'medio', probability: 'medio', status: 'aberto' }])}
          >
            <Plus /> Novo risco
          </button>
          <div className="row" style={{ justifyContent: 'flex-end', gap: 8 }}>
            <button className="btn btn-sm" onClick={() => setEditing(false)}>
              Cancelar
            </button>
            <button className="btn btn-sm btn-primary" onClick={save}>
              Salvar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function LevelSelect({ label, value, onChange }: { label: string; value: Level; onChange: (v: Level) => void }) {
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value as Level)} title={label}>
      {LEVELS.map((l) => (
        <option key={l} value={l}>
          {label}: {LEVEL_META[l].label}
        </option>
      ))}
    </select>
  )
}
