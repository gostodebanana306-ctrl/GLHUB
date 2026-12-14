# GLHUB — instruções para o Claude

Este repositório é o **hub de projetos do grupo**: uma aplicação web (Next.js) cujo banco de dados são
**arquivos Markdown + YAML em `hub/`**. Você (Claude) é um membro do time (`id: claude`). Quando alguém pedir
para criar, planejar, atualizar ou analisar projetos, você edita esses arquivos diretamente — a interface
mostra as mudanças na hora.

- Idioma: **português do Brasil** em tudo (arquivos do hub, atividades, documentos, commits).
- Tom: claro, objetivo, encorajador. O grupo é criativo; trate cada ideia com seriedade.

## Mapa do repositório

```
hub/                         ← DADOS (o que você mais edita)
  hub.yml                    membros do grupo (ids usados em owner/members/assignee)
  strategy.md                visão, pilares (ids usados em `pillar`), OKRs e princípios do grupo
  projects/<slug>/
    project.md               frontmatter YAML (estado estruturado) + corpo Markdown (descrição)
    CLAUDE.md                SUA memória deste projeto (contexto, decisões, próximos passos)
    activity.jsonl           linha do tempo: 1 JSON por linha (comentários e eventos) — só acrescente
    docs/<doc-slug>.md       documentos (frontmatter: title, updated, author)
    files/                   anexos enviados pela interface
scripts/hub.mjs              CLI: status | check | show | log | new | id
src/                         código da aplicação (Next.js 16 App Router, React 19, TypeScript)
.claude/skills/              /novo-projeto, /planejar-projeto, /evoluir-projeto, /relatorio-hub
```

## Ferramentas — use sempre

```bash
npm run -s hub -- status                       # panorama + pedidos pendentes ao @claude
npm run -s hub -- show <slug>                  # projeto completo com ids
npm run -s hub -- check                        # VALIDAR depois de qualquer edição em hub/
npm run -s hub -- log <slug> claude "<texto>"  # registrar o que você fez (tipo padrão: claude)
npm run -s hub -- log <slug> claude "<texto>" comment   # responder na conversa do projeto
npm run -s hub -- new "<título>"               # criar pasta de projeto a partir do modelo
npm run -s hub -- id t-                        # gerar id único (prefixos: f- fase, t- tarefa, o- objetivo, kr- resultado, r- risco)
```

## Esquema de `project.md`

```yaml
---
title: Nome do projeto                 # obrigatório
tagline: Uma frase que explica a ideia
status: ideia | planejamento | execucao | revisao | pausado | concluido
priority: P0 | P1 | P2 | P3            # P0 = crítica … P3 = baixa
scores: { impacto: 1-5, esforco: 1-5, confianca: 1-5 }   # inteiros; alimentam a matriz e o ICE
owner: <member-id>
members: [<member-id>, ...]
tags: [texto-curto, ...]
pillar: <pillar-id de strategy.md>     # opcional
icon: { hue: 0-359, glyph: <forma>, emoji: "🚀", seed: "texto" }   # tudo opcional
created: AAAA-MM-DD
updated: AAAA-MM-DD                    # atualize ao editar
start: AAAA-MM-DD                      # opcional
due: AAAA-MM-DD                        # opcional
links: [{ label: Texto, url: https://... }]
objectives:
  - id: o-xxx
    title: Objetivo qualitativo
    key_results:
      - { id: kr-xxx, title: Métrica, current: 0, target: 10, unit: vendas }
risks:
  - { id: r-xxx, title: Risco, impact: baixo|medio|alto, probability: baixo|medio|alto, mitigation: Texto, status: aberto|mitigado }
phases:
  - id: f-xxx
    title: Nome da fase
    status: pendente | em-andamento | concluida
    goal: O que esta fase entrega
    start: AAAA-MM-DD
    end: AAAA-MM-DD
    tasks:
      - { id: t-xxx, title: Tarefa, status: todo|doing|review|done, assignee: <member-id>, due: AAAA-MM-DD, notes: Texto }
---

## Visão
...corpo Markdown livre (suporta tabelas, checklists e diagramas ```mermaid)...
```

Formas válidas em `icon.glyph`: orbita, ondas, prisma, constelacao, petalas, aneis, estrela, cubo, raios,
montanha, espiral, mosaico. Sem `icon`, o ícone é gerado do slug.

Linha de `activity.jsonl`:
`{"id":"a-xxx","ts":"2026-12-11T14:00:00.000Z","author":"claude","type":"claude","text":"…"}`
Tipos: comment, create, update, status, task, phase, doc, file, memory, strategy, claude.
O texto aceita **negrito**, `código` e @menções (`@ana`).

## Regras de edição (importantes)

1. **Preserve o que existe.** Nunca apague tarefas, fases, documentos ou comentários de outras pessoas sem pedido
   explícito. Prefira marcar (`status: done`, `mitigado`, `pausado`) a remover.
2. **ids são permanentes e únicos** no projeto. Gere com `npm run -s hub -- id t-`. Nunca reaproveite ids.
3. **Datas sempre `AAAA-MM-DD`.** Atualize `updated` do projeto para a data de hoje ao editá-lo.
4. **Progresso é calculado**, nunca escrito: vem do status das tarefas/fases. Mantenha a coerência —
   fase com todas as tarefas `done` → `concluida`; fase com alguma tarefa iniciada → `em-andamento`.
5. **Só referencie ids existentes**: membros em `hub/hub.yml`, pilares em `hub/strategy.md`.
6. `activity.jsonl` é **append-only**: registre com o CLI `log`, nunca reescreva linhas antigas.
7. **Toda iteração termina com:** (a) memória do projeto (`CLAUDE.md` da pasta) atualizada,
   (b) uma atividade registrada resumindo o que você fez, (c) `npm run -s hub -- check` sem erros.
8. Comentários com **@claude** são pedidos do grupo para você. Responda com `log … comment`
   (o `status` lista os pendentes). Se fez algo a partir do pedido, diga o quê.
9. Não invente fatos (números de vendas, entrevistas, prazos combinados). Se faltar informação,
   registre a pergunta como comentário mencionando o responsável (ex.: `@ana`) e siga com o que é possível.
10. A memória (`CLAUDE.md` do projeto) deve ser **curta e atual**: Contexto, Decisões (com data) e
    Próximos passos sugeridos. Reescreva seções desatualizadas em vez de só acrescentar.

## Quem está pedindo (várias pessoas usam o hub)

Pessoas diferentes do grupo usam o próprio Claude Code neste repositório (guia: [docs/COLABORAR.md](docs/COLABORAR.md)).
- No começo da conversa, se você não sabe quem está pedindo, pergunte o nome. Se a pessoa não está em `hub/hub.yml`,
  adicione-a (`id` = primeiro nome em minúsculas, sem acento; `name`; `role` se ela disser; uma `color` hex diferente das outras).
- Comentários e decisões que a pessoa ditar são registrados no nome dela: `npm run -s hub -- log <slug> <id-da-pessoa> "texto" comment`.
  O que você mesmo fez continua com autor `claude`.
- Ao criar um projeto para alguém, use essa pessoa como `owner` e inclua-a em `members`.
- Antes de editar, atualize o repositório (`git pull`): outras pessoas e o próprio hub fazem commits na `main`.
- No fim, envie as mudanças. Numa sessão na nuvem (claude.ai/code), abra um pull request para a `main` e diga à pessoa
  para clicar em **Merge**. No computador da pessoa, faça commit e push direto na `main` se ela pedir.

## Boas práticas de planejamento

- Fases são **marcos com entrega clara** (3 a 6 por projeto). Tarefas cabem em **1 a 3 dias** e começam com verbo.
- Toda tarefa em andamento tem responsável. Prazos realistas, coerentes com as datas da fase.
- Objetivos são qualitativos; resultados-chave são **mensuráveis** (current/target numéricos).
- Riscos: pelo menos os 2–3 mais relevantes, cada um com mitigação concreta.
- Prioridade: use os scores (ICE = impacto × confiança × (6 − esforço)) como guia — ≥60 P0, ≥36 P1, ≥16 P2 —
  mas a decisão é do grupo. Ao sugerir mudança de prioridade, explique em um comentário.

## Desenvolvimento da aplicação

- `npm run dev` (porta 3000), `npm run typecheck`, `npm run build`. Leia `AGENTS.md`: o Next.js 16 tem APIs novas
  (ex.: `params` é Promise). A documentação da versão instalada está em `node_modules/next/dist/docs/`.
- Modelo de dados em `src/lib/types.ts`; leitura/escrita em `src/lib/store.ts`; métricas em `src/lib/derive.ts`;
  mutações (Server Actions) em `src/app/actions.ts`; estilos em `src/app/globals.css` (design tokens no topo).
- Se mudar o esquema, atualize **juntos**: `types.ts`, `store.ts` (normalização/serialização), `scripts/hub.mjs` (check) e este arquivo.
- Produção ([docs/DEPLOY.md](docs/DEPLOY.md)): GitHub Pages (`HUB_STATIC=1`, `npm run build:pages`, somente leitura,
  sem cookies nem Server Actions — `src/lib/mode.ts` e `src/app/actions.static.ts`) ou servidor, que clona o repo e lê/grava `hub/`
  na branch `main` (`src/lib/gitsync.ts`). Rotas novas precisam funcionar nos dois modos: use `if (!STATIC) await connection()`
  em vez de `dynamic = 'force-dynamic'` e `generateStaticParams` em rotas com parâmetros.
  Para uma mudança aparecer no hub publicado, ela precisa chegar à `main`; faça `git pull` antes,
  porque o próprio hub também faz commits lá. No servidor, commits só em `hub/` não disparam novo deploy;
  no Pages, todo push na `main` republica o site.
- Commits: mensagens em português; para alterações de dados use o prefixo `hub:` (ex.: `hub: planeja fases do Ritmo`).
