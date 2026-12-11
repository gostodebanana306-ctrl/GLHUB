# GLHUB — Plano de execução

> Hub de criações e projetos compartilhados do grupo. Estética premium, links indexáveis,
> ícones gerados, priorização visual, acompanhamento de execução, documentos, conversa —
> e o Claude como membro do time, lendo e atualizando os projetos a partir de arquivos.

## 1. Princípios de arquitetura

| Decisão | Por quê |
|---|---|
| **Os arquivos são o banco de dados** (`hub/projects/<slug>/…` em Markdown + YAML) | O Claude lê e edita os projetos diretamente, tudo fica versionado no git, e nada se perde se o servidor cair. |
| **Next.js (App Router) + React + TypeScript** | Páginas renderizadas no servidor → cada projeto/documento tem URL própria e indexável (metadados, Open Graph, sitemap). |
| **Server Actions** para edição | A interface edita os mesmos arquivos que o Claude edita. Uma única fonte de verdade. |
| **Ícones generativos determinísticos** | Cada projeto ganha um ícone único (gradiente + glifo geométrico) derivado do slug — o mesmo em qualquer lugar, inclusive favicon e imagem de compartilhamento. |
| **GitHub como armazenamento** (`HUB_GIT_REPO`) | O servidor clona o repo, faz commit/push de cada edição e puxa as do Claude. Roda até em hospedagem gratuita sem disco ([DEPLOY.md](DEPLOY.md)). |
| **Sem dependências pesadas de UI** | CSS próprio com design tokens → controle total da estética, leve e rápido. |

## 2. Modelo de dados

```
hub/
├── hub.yml                 # nome do hub, membros da equipe
├── strategy.md             # visão, pilares estratégicos, OKRs do grupo
└── projects/<slug>/
    ├── project.md          # frontmatter (status, prioridade, fases, tarefas, OKRs, riscos) + descrição
    ├── CLAUDE.md           # memória do projeto para o Claude (contexto, decisões, próximos passos)
    ├── activity.jsonl      # linha do tempo: comentários e eventos (append-only, amigável a merge)
    ├── docs/*.md           # documentos do projeto (cada um com link próprio)
    └── files/*             # anexos enviados
```

## 3. Funcionalidades

**Visão geral (dashboard)** — KPIs, foco da semana (P0/P1), prazos próximos, saúde dos projetos, atividade recente.
**Projetos** — galeria com busca/filtros e quadro Kanban por status (arrastar e soltar).
**Projeto** (`/p/<slug>`) — capa com ícone gerado, progresso, jornada de fases, quadro de tarefas,
OKRs, riscos, documentos, anexos, memória do Claude, comentários e linha do tempo. Tudo editável.
**Prioridades** — matriz Impacto × Esforço arrastável + ranking por pontuação ICE.
**Roadmap** — linha do tempo (Gantt) de todas as fases de todos os projetos.
**Estratégia** — visão do grupo, pilares e OKRs ligados aos projetos.
**Equipe** — membros, carga de trabalho, tarefas de cada um.
**Guia Claude** — como o grupo e o Claude trabalham juntos no hub.
**Extras** — paleta de comandos (⌘K), tema claro/escuro, atualização ao vivo, confete ao concluir,
diagramas Mermaid nos documentos, senha opcional para edição, exportação JSON (`/api/hub`).

## 4. Integração com o Claude

- `CLAUDE.md` (raiz): explica o hub, o esquema dos arquivos e as regras de edição.
- `hub/projects/<slug>/CLAUDE.md`: memória viva de cada projeto (carregada automaticamente pelo Claude Code).
- Skills em `.claude/skills/`: `/novo-projeto`, `/evoluir-projeto`, `/planejar-projeto`, `/relatorio-hub`.
- `npm run hub -- check|status|log`: CLI que valida os arquivos, gera relatórios e registra atividades —
  o Claude roda depois de cada alteração.

## 5. Etapas de execução

1. ✅ Planejamento e arquitetura (este documento)
2. ✅ Fundação: Next.js, design system, camada de dados (leitura/escrita de arquivos)
3. ✅ Ícones generativos, componentes base (badges, anel de progresso, avatares, markdown)
4. ✅ Páginas: visão geral, projetos (galeria + Kanban), página do projeto
5. ✅ Edição completa: fases, tarefas, OKRs, riscos, documentos, anexos, comentários
6. ✅ Prioridades (matriz), roadmap, estratégia, equipe
7. ✅ SEO: metadados, Open Graph, sitemap, ícones por rota
8. ✅ Integração Claude: CLAUDE.md, skills, CLI `hub`
9. ✅ Projetos de exemplo, guia, README, verificação visual
10. ✅ Publicação: GitHub como armazenamento, `render.yaml` (gratuito), `railway.json`, `/api/saude`, [DEPLOY.md](DEPLOY.md)
11. Evoluções futuras: login por conta (OAuth), notificações (e-mail/WhatsApp), integração com GitHub Issues,
    reações nos comentários, histórico de versões dos documentos pela interface (via git)
