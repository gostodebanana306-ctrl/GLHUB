// Modelo de dados do GLHUB. Espelha exatamente o que fica nos arquivos de hub/.
// Se mudar algo aqui, atualize também CLAUDE.md e scripts/hub.mjs.

export const PROJECT_STATUSES = ['ideia', 'planejamento', 'execucao', 'revisao', 'pausado', 'concluido'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export const PRIORITIES = ['P0', 'P1', 'P2', 'P3'] as const
export type Priority = (typeof PRIORITIES)[number]

export const TASK_STATUSES = ['todo', 'doing', 'review', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const PHASE_STATUSES = ['pendente', 'em-andamento', 'concluida'] as const
export type PhaseStatus = (typeof PHASE_STATUSES)[number]

export const LEVELS = ['baixo', 'medio', 'alto'] as const
export type Level = (typeof LEVELS)[number]

export interface Member {
  id: string
  name: string
  role?: string
  color?: string
  emoji?: string
  ai?: boolean
}

export interface HubConfig {
  name: string
  tagline: string
  members: Member[]
}

export interface Task {
  id: string
  title: string
  status: TaskStatus
  assignee?: string
  due?: string
  notes?: string
}

export interface Phase {
  id: string
  title: string
  status: PhaseStatus
  goal?: string
  start?: string
  end?: string
  tasks: Task[]
}

export interface KeyResult {
  id: string
  title: string
  current: number
  target: number
  unit?: string
}

export interface Objective {
  id: string
  title: string
  key_results: KeyResult[]
}

export interface Risk {
  id: string
  title: string
  impact: Level
  probability: Level
  mitigation?: string
  status: 'aberto' | 'mitigado'
}

export interface Scores {
  impacto: number // 1-5
  esforco: number // 1-5
  confianca: number // 1-5
}

export interface IconSpec {
  seed?: string
  hue?: number
  glyph?: string
  emoji?: string
}

export interface ProjectLink {
  label: string
  url: string
}

export interface ProjectMeta {
  title: string
  tagline: string
  status: ProjectStatus
  priority: Priority
  scores: Scores
  owner?: string
  members: string[]
  tags: string[]
  pillar?: string
  icon: IconSpec
  created: string
  updated: string
  start?: string
  due?: string
  links: ProjectLink[]
  objectives: Objective[]
  risks: Risk[]
  phases: Phase[]
}

export interface Project extends ProjectMeta {
  slug: string
  body: string
}

export interface DocMeta {
  slug: string
  title: string
  updated: string
  author?: string
  summary?: string
}

export interface Doc extends DocMeta {
  content: string
}

export interface FileEntry {
  name: string
  size: number
  updated: string
}

export type ActivityType =
  | 'comment'
  | 'create'
  | 'update'
  | 'status'
  | 'task'
  | 'phase'
  | 'doc'
  | 'file'
  | 'memory'
  | 'strategy'
  | 'claude'

export interface Activity {
  id: string
  ts: string
  author: string
  type: ActivityType
  text: string
  project?: string
}

export interface Pillar {
  id: string
  title: string
  description?: string
  color?: string
}

export interface Strategy {
  vision: string
  mission?: string
  pillars: Pillar[]
  objectives: Objective[]
  principles: string[]
  body: string
}
