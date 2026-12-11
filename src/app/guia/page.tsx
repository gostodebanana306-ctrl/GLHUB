import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Brain, FileCode2, FolderTree, GitBranch, MessageSquareText, RefreshCw, Terminal } from 'lucide-react'
import { ClaudeMark } from '@/components/ui'
import { Markdown } from '@/components/Markdown'

export const metadata: Metadata = { title: 'Guia Claude', description: 'Como o grupo e o Claude trabalham juntos no hub.' }

const FLOW = `\`\`\`mermaid
flowchart LR
    subgraph Grupo
      A[Interface do hub] 
    end
    subgraph Arquivos["hub/ (git)"]
      P[project.md<br/>fases · tarefas · OKRs]
      M[CLAUDE.md<br/>memória]
      L[activity.jsonl<br/>conversa]
      D[docs/*.md]
    end
    subgraph Claude["Claude Code"]
      S[skills<br/>/evoluir-projeto]
    end
    A -- edita --> P
    A -- comenta --> L
    S -- lê --> P & M & L & D
    S -- atualiza --> P & M & D
    S -- responde --> L
    P -- renderiza --> A
\`\`\``

const SKILLS = [
  {
    cmd: '/novo-projeto "app de receitas em grupo"',
    title: 'Nova ideia → projeto',
    text: 'Cria a pasta, escreve visão e problema, sugere prioridade, pilar e um ícone. A ideia ganha página na hora.',
  },
  {
    cmd: '/planejar-projeto ritmo',
    title: 'Planejamento completo',
    text: 'Quebra o projeto em fases com objetivos, tarefas com responsáveis e prazos, OKRs e mapa de riscos.',
  },
  {
    cmd: '/evoluir-projeto loja-de-presets',
    title: 'Iteração da etapa atual',
    text: 'Lê tudo (inclusive a conversa), atualiza status, propõe próximos passos, cria documentos, responde @claude e atualiza a memória.',
  },
  {
    cmd: '/relatorio-hub',
    title: 'Relatório do hub',
    text: 'Visão do hub inteiro: o que avançou, o que está em risco, prazos e uma recomendação de foco para as próximas semanas.',
  },
]

export default function GuiaPage() {
  return (
    <div className="col" style={{ gap: 28, maxWidth: 1100 }}>
      <section className="card hero claude-panel reveal">
        <div className="eyebrow">
          <ClaudeMark size={14} className="claude-mark" /> Guia Claude
        </div>
        <h1 className="display h1" style={{ marginTop: 14, maxWidth: 760 }}>
          O Claude é um <span className="italic-serif" style={{ color: 'var(--claude)' }}>membro do time.</span>
        </h1>
        <p className="lead" style={{ marginTop: 14 }}>
          Todo o hub vive em arquivos simples dentro deste repositório. O Claude lê esses arquivos, entende o contexto de cada
          projeto e os atualiza — exatamente como a interface faz. Não há integração mágica: há um formato claro e instruções bem
          escritas.
        </p>
      </section>

      <section className="grid g3 stagger">
        {[
          { icon: FolderTree, t: '1. Tudo é arquivo', d: 'Cada projeto é uma pasta em hub/projects com project.md, CLAUDE.md, docs e conversa.' },
          { icon: Brain, t: '2. Memória por projeto', d: 'O CLAUDE.md de cada projeto guarda contexto e decisões. O Claude Code o carrega sozinho.' },
          { icon: RefreshCw, t: '3. Ciclo fechado', d: 'O Claude edita, valida com o CLI do hub, registra a atividade e a interface mostra tudo na hora.' },
        ].map((x) => (
          <div key={x.t} className="card card-pad col" style={{ gap: 10 }}>
            <x.icon size={22} className="claude-mark" />
            <h3 className="h3">{x.t}</h3>
            <p className="small muted" style={{ margin: 0 }}>
              {x.d}
            </p>
          </div>
        ))}
      </section>

      <section className="card card-pad">
        <div className="eyebrow">Como as peças se conectam</div>
        <Markdown className="mt">{FLOW}</Markdown>
      </section>

      <section>
        <div className="section-head">
          <div>
            <div className="eyebrow">
              <Terminal size={13} /> Comandos (skills)
            </div>
            <h2 className="h2" style={{ marginTop: 4 }}>
              Peça no Claude Code, dentro do repositório
            </h2>
          </div>
        </div>
        <div className="grid g2 stagger">
          {SKILLS.map((s) => (
            <div key={s.cmd} className="card card-pad col" style={{ gap: 10 }}>
              <h3 className="h3">{s.title}</h3>
              <div className="terminal">
                <span className="p">›</span> {s.cmd}
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                {s.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid g2 gap-lg">
        <div className="card card-pad col" style={{ gap: 12 }}>
          <h3 className="h3 row" style={{ gap: 8 }}>
            <MessageSquareText size={16} className="muted" /> Sem Claude Code? Também funciona
          </h3>
          <p className="small muted" style={{ margin: 0 }}>
            Na aba <strong>Memória Claude</strong> de qualquer projeto, clique em <em>Copiar briefing para o Claude</em>. Você recebe um
            resumo completo — descrição, fases, tarefas com ids, riscos, memória e conversa — pronto para colar no claude.ai. Depois,
            aplique as sugestões pela interface.
          </p>
        </div>
        <div className="card card-pad col" style={{ gap: 12 }}>
          <h3 className="h3 row" style={{ gap: 8 }}>
            <GitBranch size={16} className="muted" /> Mantendo todos em sincronia
          </h3>
          <p className="small muted" style={{ margin: 0 }}>
            Com <code className="mono">HUB_GIT_SYNC=1</code>, o servidor do hub faz commit e push de cada edição e puxa as alterações
            do Claude a cada minuto. O git vira o histórico completo do grupo: quem mudou o quê, e quando.
          </p>
        </div>
      </section>

      <section className="card card-pad">
        <h3 className="h3 row" style={{ gap: 8 }}>
          <FileCode2 size={16} className="muted" /> Ferramentas de linha de comando
        </h3>
        <div className="terminal" style={{ marginTop: 14 }}>
          <span className="p">$</span> npm run hub -- status          <span style={{ color: '#7d7d92' }}># panorama de todos os projetos</span>
          {'\n'}
          <span className="p">$</span> npm run hub -- check           <span style={{ color: '#7d7d92' }}># valida todos os arquivos do hub</span>
          {'\n'}
          <span className="p">$</span> npm run hub -- show ritmo      <span style={{ color: '#7d7d92' }}># detalhes de um projeto</span>
          {'\n'}
          <span className="p">$</span> npm run hub -- log ritmo claude &quot;texto&quot;  <span style={{ color: '#7d7d92' }}># registra atividade</span>
        </div>
        <Link href="/projetos" className="btn btn-claude btn-sm" style={{ marginTop: 16 }}>
          Escolher um projeto para evoluir <ArrowRight size={14} />
        </Link>
      </section>
    </div>
  )
}
