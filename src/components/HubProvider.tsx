'use client'
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle2, AlertTriangle } from 'lucide-react'
import type { Result } from '@/app/actions'
import type { IconSpec, Member, Priority, ProjectStatus } from '@/lib/types'

export interface ProjectSummary {
  slug: string
  title: string
  tagline: string
  status: ProjectStatus
  priority: Priority
  icon: IconSpec
  progress: number
}

interface HubCtx {
  hubName: string
  members: Member[]
  me: string | null
  canEdit: boolean
  passcode: boolean
  projects: ProjectSummary[]
  member: (id?: string) => Member | undefined
  toast: (msg: string, kind?: 'ok' | 'err') => void
  /** Executa uma Server Action, mostra erro/sucesso e atualiza a página. */
  run: <T>(p: Promise<Result<T>>, success?: string) => Promise<Result<T>>
  celebrate: () => void
}

const Ctx = createContext<HubCtx | null>(null)

export function useHub() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useHub fora do HubProvider')
  return c
}

interface Toast {
  id: number
  msg: string
  kind: 'ok' | 'err'
}

export function HubProvider({
  children,
  hubName,
  members,
  me,
  canEdit,
  passcode,
  projects,
}: {
  children: ReactNode
  hubName: string
  members: Member[]
  me: string | null
  canEdit: boolean
  passcode: boolean
  projects: ProjectSummary[]
}) {
  const router = useRouter()
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const toast = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    const id = ++seq.current
    setToasts((t) => [...t, { id, msg, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 5200 : 2600)
  }, [])

  const run = useCallback(
    async <T,>(p: Promise<Result<T>>, success?: string) => {
      const r = await p
      if (!r.ok) toast(r.error, 'err')
      else {
        if (success) toast(success)
        router.refresh()
      }
      return r
    },
    [router, toast],
  )

  const celebrate = useCallback(() => confetti(canvasRef.current), [])

  const value = useMemo<HubCtx>(
    () => ({
      hubName,
      members,
      me,
      canEdit,
      passcode,
      projects,
      member: (id?: string) => members.find((m) => m.id === id),
      toast,
      run,
      celebrate,
    }),
    [hubName, members, me, canEdit, passcode, projects, toast, run, celebrate],
  )

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.kind}`}>
            {t.kind === 'ok' ? (
              <CheckCircle2 size={17} color="var(--good)" />
            ) : (
              <AlertTriangle size={17} color="var(--bad)" />
            )}
            {t.msg}
          </div>
        ))}
      </div>
      <canvas
        ref={canvasRef}
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 300, width: '100vw', height: '100vh' }}
      />
    </Ctx.Provider>
  )
}

// Confete leve, sem dependências — dispara ao concluir projetos e fases.
function confetti(canvas: HTMLCanvasElement | null) {
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  canvas.width = window.innerWidth * dpr
  canvas.height = window.innerHeight * dpr
  ctx.scale(dpr, dpr)
  const colors = ['#a594ff', '#3ee0cf', '#ffb86b', '#f472b6', '#34d399', '#fff']
  const parts = Array.from({ length: 160 }, () => ({
    x: window.innerWidth / 2 + (Math.random() - 0.5) * 200,
    y: window.innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 16,
    vy: -Math.random() * 14 - 4,
    s: 4 + Math.random() * 6,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.3,
    c: colors[Math.floor(Math.random() * colors.length)],
    life: 0,
  }))
  let frame = 0
  const tick = () => {
    frame++
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    for (const p of parts) {
      p.vy += 0.35
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.r += p.vr
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.r)
      ctx.globalAlpha = Math.max(0, 1 - frame / 140)
      ctx.fillStyle = p.c
      ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2)
      ctx.restore()
    }
    if (frame < 140) requestAnimationFrame(tick)
    else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }
  requestAnimationFrame(tick)
}
