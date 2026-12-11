// Utilidades isomórficas (servidor e cliente).
import type { Level, PhaseStatus, Priority, ProjectStatus, TaskStatus } from './types'

export function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,80}$/

export function uid(prefix = ''): string {
  const r = Math.random().toString(36).slice(2, 7)
  const t = Date.now().toString(36).slice(-3)
  return `${prefix}${t}${r}`
}

export function today(): string {
  return new Date().toISOString().slice(0, 10)
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export function hashString(s: string): number {
  // FNV-1a 32 bits — determinístico, rápido, bom espalhamento.
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export const STATUS_META: Record<ProjectStatus, { label: string; color: string; hint: string }> = {
  ideia: { label: 'Ideia', color: '#a78bfa', hint: 'Semente: ainda sendo explorada' },
  planejamento: { label: 'Planejamento', color: '#60a5fa', hint: 'Desenhando fases, metas e riscos' },
  execucao: { label: 'Em execução', color: '#34d399', hint: 'Mão na massa' },
  revisao: { label: 'Em revisão', color: '#fbbf24', hint: 'Validando entregas' },
  pausado: { label: 'Pausado', color: '#94a3b8', hint: 'Em espera consciente' },
  concluido: { label: 'Concluído', color: '#f472b6', hint: 'Entregue e celebrado' },
}

export const PRIORITY_META: Record<Priority, { label: string; short: string; color: string; weight: number }> = {
  P0: { label: 'Crítica', short: 'P0', color: '#fb7185', weight: 4 },
  P1: { label: 'Alta', short: 'P1', color: '#fb923c', weight: 3 },
  P2: { label: 'Média', short: 'P2', color: '#facc15', weight: 2 },
  P3: { label: 'Baixa', short: 'P3', color: '#94a3b8', weight: 1 },
}

export const TASK_META: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'A fazer', color: '#94a3b8' },
  doing: { label: 'Fazendo', color: '#60a5fa' },
  review: { label: 'Revisão', color: '#fbbf24' },
  done: { label: 'Feito', color: '#34d399' },
}

export const PHASE_META: Record<PhaseStatus, { label: string; color: string }> = {
  pendente: { label: 'Pendente', color: '#64748b' },
  'em-andamento': { label: 'Em andamento', color: '#60a5fa' },
  concluida: { label: 'Concluída', color: '#34d399' },
}

export const LEVEL_META: Record<Level, { label: string; value: number }> = {
  baixo: { label: 'Baixo', value: 1 },
  medio: { label: 'Médio', value: 2 },
  alto: { label: 'Alto', value: 3 },
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export function parseDate(d?: string): Date | null {
  if (!d) return null
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T12:00:00') : new Date(d)
  return isNaN(date.getTime()) ? null : date
}

export function formatDate(d?: string, withYear = false): string {
  const date = parseDate(d)
  if (!date) return '—'
  const base = `${date.getDate()} ${MONTHS[date.getMonth()]}`
  return withYear || date.getFullYear() !== new Date().getFullYear() ? `${base} ${date.getFullYear()}` : base
}

export function daysUntil(d?: string): number | null {
  const date = parseDate(d)
  if (!date) return null
  const now = new Date()
  now.setHours(12, 0, 0, 0)
  return Math.round((date.getTime() - now.getTime()) / 86400000)
}

export function relativeTime(iso: string): string {
  const date = new Date(iso)
  const diff = (Date.now() - date.getTime()) / 1000
  if (isNaN(diff)) return ''
  if (diff < 60) return 'agora'
  if (diff < 3600) return `há ${Math.floor(diff / 60)} min`
  if (diff < 86400) return `há ${Math.floor(diff / 3600)} h`
  if (diff < 86400 * 7) return `há ${Math.floor(diff / 86400)} d`
  return formatDate(iso.slice(0, 10))
}

export function dueLabel(d?: string): { text: string; tone: 'late' | 'soon' | 'ok' | 'none' } {
  const n = daysUntil(d)
  if (n === null) return { text: 'sem prazo', tone: 'none' }
  if (n < 0) return { text: `atrasado ${-n}d`, tone: 'late' }
  if (n === 0) return { text: 'hoje', tone: 'soon' }
  if (n === 1) return { text: 'amanhã', tone: 'soon' }
  if (n <= 7) return { text: `em ${n} dias`, tone: 'soon' }
  return { text: formatDate(d), tone: 'ok' }
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}
