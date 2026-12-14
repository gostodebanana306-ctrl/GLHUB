'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  BookOpen,
  Compass,
  FolderKanban,
  GanttChart,
  LayoutDashboard,
  Lock,
  Moon,
  Plus,
  Search,
  Sun,
  Target,
  Users,
  ArrowRight,
  Check,
  Eye,
} from 'lucide-react'
import { useHub } from './HubProvider'
import { Avatar } from './Avatar'
import { ClaudeMark, ProjectIcon } from './ui'
import { setIdentity } from '@/app/actions'
import { STATUS_META } from '@/lib/util'
import { githubRepoUrl, STATIC } from '@/lib/mode'

const NAV = [
  { href: '/', label: 'Visão geral', icon: LayoutDashboard, hint: 'Resumo do hub: foco, prazos e atividade' },
  { href: '/projetos', label: 'Projetos', icon: FolderKanban, hint: 'Todas as ideias e projetos, com filtros' },
  { href: '/prioridades', label: 'Prioridades', icon: Target, hint: 'Impacto × esforço: o que fazer primeiro' },
  { href: '/roadmap', label: 'Roadmap', icon: GanttChart, hint: 'Linha do tempo das fases de cada projeto' },
  { href: '/estrategia', label: 'Estratégia', icon: Compass, hint: 'Visão, pilares e objetivos do grupo' },
  { href: '/equipe', label: 'Equipe', icon: Users, hint: 'Quem faz parte e o que cada um está fazendo' },
]

export function Shell({ children }: { children: ReactNode }) {
  const { hubName, projects, canEdit, passcode } = useHub()
  const pathname = usePathname()
  const [palette, setPalette] = useState(false)
  useLiveRefresh()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))
  const active = projects.filter((p) => p.status !== 'concluido' && p.status !== 'pausado').slice(0, 9)

  return (
    <div className="shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <span className="brand-mark">{hubName.slice(0, 2).toUpperCase()}</span>
          <span>
            <div className="brand-name">{hubName}</div>
            <div className="brand-sub">criações em movimento</div>
          </span>
        </Link>
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} title={n.hint} className={`nav-item ${isActive(n.href) ? 'active' : ''}`}> 
            <n.icon />
            {n.label}
            {n.href === '/projetos' && <span className="count">{projects.length}</span>}
          </Link>
        ))}
        <div className="nav-label">Em movimento</div>
        <div className="sidebar-projects">
          {active.map((p) => (
            <Link key={p.slug} href={`/p/${p.slug}`} className="sidebar-project" title={p.title}>
              <ProjectIcon slug={p.slug} icon={p.icon} size={20} />
              <span className="name">{p.title}</span>
              <span
                style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: 9, background: STATUS_META[p.status].color, flex: 'none' }}
              />
            </Link>
          ))}
          {!active.length && <span className="tiny faint" style={{ padding: '4px 10px' }}>Nenhum projeto ativo</span>}
        </div>
        <div className="sidebar-foot">
          <Link href="/guia" className={`nav-item ${isActive('/guia') ? 'active' : ''}`}>
            <ClaudeMark size={17} className="claude-mark" />
            Guia Claude
          </Link>
          {passcode && !canEdit && (
            <Link href="/entrar" className="nav-item">
              <Lock /> Desbloquear edição
            </Link>
          )}
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="search-trigger" onClick={() => setPalette(true)}>
            <Search size={16} />
            <span>Buscar projetos, páginas, ações…</span>
            <kbd>⌘K</kbd>
          </button>
          <div className="topbar-spacer" />
          <ThemeToggle />
          {canEdit && (
            <Link href="/novo" className="btn btn-primary btn-sm">
              <Plus /> <span className="hide-sm">Novo projeto</span>
            </Link>
          )}
          {STATIC ? <ReadOnlyBadge /> : <IdentityMenu />}
        </header>
        <main className="content">{children}</main>
      </div>

      <nav className="mobile-nav">
        {NAV.slice(0, 5).map((n) => (
          <Link key={n.href} href={n.href} className={isActive(n.href) ? 'active' : ''}>
            <n.icon />
            {n.label.split(' ')[0]}
          </Link>
        ))}
      </nav>

      {palette && <CommandPalette onClose={() => setPalette(false)} />}
    </div>
  )
}

function useLiveRefresh() {
  const router = useRouter()
  useEffect(() => {
    if (STATIC) return // site estático: não há servidor para trazer novidades
    const refresh = () => {
      const el = document.activeElement
      const typing = el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT' || (el as HTMLElement).isContentEditable)
      if (document.visibilityState === 'visible' && !typing) router.refresh()
    }
    const iv = setInterval(refresh, 25_000)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(iv)
      window.removeEventListener('focus', refresh)
    }
  }, [router])
}

function ThemeToggle() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  useEffect(() => {
    setTheme((document.documentElement.dataset.theme as 'dark' | 'light') || 'dark')
  }, [])
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.dataset.theme = next
    localStorage.setItem('glhub-theme', next)
  }
  return (
    <button className="btn btn-ghost icon-btn" onClick={toggle} title="Alternar tema" aria-label="Alternar tema">
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
    </button>
  )
}

/** Versão publicada no GitHub Pages: só leitura; a edição acontece pelo Claude ou pelo GitHub. */
function ReadOnlyBadge() {
  const repo = githubRepoUrl()
  return (
    <a
      className="chip"
      href={repo || undefined}
      target="_blank"
      rel="noreferrer"
      title="Esta é a versão publicada do hub. Para editar, peça ao Claude ou altere os arquivos em hub/ no GitHub."
      style={{ gap: 6, padding: '6px 12px' }}
    >
      <Eye size={14} /> <span className="hide-sm">Somente leitura</span>
    </a>
  )
}

function IdentityMenu() {
  const { members, me, run, member } = useHub()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  const humans = members.filter((m) => !m.ai)
  return (
    <div className="rel" ref={ref}>
      <button
        className={`btn btn-sm ${me ? 'btn-ghost' : 'glow-border'}`}
        onClick={() => setOpen((v) => !v)}
        style={{ paddingLeft: me ? 4 : 12 }}
      >
        {me ? (
          <>
            <Avatar id={me} />
            <span className="hide-sm">{member(me)?.name}</span>
          </>
        ) : (
          'Quem é você?'
        )}
      </button>
      {open && (
        <div className="menu" style={{ right: 0, top: 'calc(100% + 8px)' }}>
          <div className="tiny faint" style={{ padding: '6px 10px' }}>
            Você está editando como…
          </div>
          {humans.map((m) => (
            <button
              key={m.id}
              className={`menu-item ${m.id === me ? 'on' : ''}`}
              onClick={async () => {
                await run(setIdentity(m.id), `Olá, ${m.name}!`)
                setOpen(false)
              }}
            >
              <Avatar id={m.id} size="sm" />
              <span className="grow">{m.name}</span>
              {m.id === me && <Check />}
            </button>
          ))}
          <div className="divider" style={{ margin: '6px 0' }} />
          <Link href="/equipe" className="menu-item" onClick={() => setOpen(false)}>
            <Users /> Gerenciar equipe
          </Link>
        </div>
      )}
    </div>
  )
}

interface Cmd {
  id: string
  group: string
  label: string
  hint?: string
  icon: ReactNode
  action: () => void
}

function CommandPalette({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const { projects, canEdit } = useHub()
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const go = (href: string) => {
    router.push(href)
    onClose()
  }

  const all = useMemo<Cmd[]>(() => {
    const cmds: Cmd[] = []
    for (const p of projects)
      cmds.push({
        id: `p-${p.slug}`,
        group: 'Projetos',
        label: p.title,
        hint: `${STATUS_META[p.status].label} · ${p.progress}%`,
        icon: <ProjectIcon slug={p.slug} icon={p.icon} size={24} />,
        action: () => go(`/p/${p.slug}`),
      })
    for (const n of [...NAV, { href: '/guia', label: 'Guia Claude', icon: BookOpen }])
      cmds.push({ id: `n-${n.href}`, group: 'Navegar', label: n.label, icon: <n.icon className="lead-ico" />, action: () => go(n.href) })
    if (canEdit)
      cmds.push({ id: 'new', group: 'Ações', label: 'Criar novo projeto', icon: <Plus className="lead-ico" />, action: () => go('/novo') })
    cmds.push({
      id: 'theme',
      group: 'Ações',
      label: 'Alternar tema claro/escuro',
      icon: <Sun className="lead-ico" />,
      action: () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'
        document.documentElement.dataset.theme = next
        localStorage.setItem('glhub-theme', next)
        onClose()
      },
    })
    return cmds
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects, canEdit])

  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  const filtered = q ? all.filter((c) => norm(`${c.label} ${c.hint ?? ''} ${c.group}`).includes(norm(q))) : all

  useEffect(() => setIdx(0), [q])
  useEffect(() => {
    listRef.current?.querySelector('.palette-item.on')?.scrollIntoView({ block: 'nearest' })
  }, [idx])

  let lastGroup = ''
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()}>
        <input
          autoFocus
          placeholder="O que você procura?"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose()
            if (e.key === 'ArrowDown') {
              e.preventDefault()
              setIdx((i) => Math.min(filtered.length - 1, i + 1))
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault()
              setIdx((i) => Math.max(0, i - 1))
            }
            if (e.key === 'Enter') filtered[idx]?.action()
          }}
        />
        <div className="palette-list" ref={listRef}>
          {!filtered.length && <div className="empty">Nada encontrado para “{q}”.</div>}
          {filtered.map((c, i) => {
            const head = c.group !== lastGroup
            lastGroup = c.group
            return (
              <div key={c.id}>
                {head && <div className="palette-group">{c.group}</div>}
                <div className={`palette-item ${i === idx ? 'on' : ''}`} onMouseEnter={() => setIdx(i)} onClick={c.action}>
                  {c.icon}
                  <span className="grow truncate">{c.label}</span>
                  {c.hint && <span className="tiny faint">{c.hint}</span>}
                  {i === idx && <ArrowRight size={14} className="faint" />}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
