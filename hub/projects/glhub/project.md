---
title: GLHUB
tagline: O próprio hub — onde nossas ideias viram projetos, e projetos viram entregas.
status: execucao
priority: P0
scores:
  impacto: 5
  esforco: 3
  confianca: 5
owner: ana
members:
  - ana
  - bruno
  - carla
  - claude
tags:
  - plataforma
  - interno
pillar: plataforma
icon:
  glyph: constelacao
  hue: 258
created: 2026-12-10
updated: 2026-12-11
start: 2026-12-10
due: 2027-01-31
links:
  - label: Repositório
    url: https://github.com/gostodebanana306-ctrl/GLHUB
objectives:
  - id: o-hub-1
    title: O grupo usa o hub como fonte única de verdade
    key_results:
      - id: kr-hub-1
        title: Projetos do grupo cadastrados
        current: 5
        target: 10
        unit: projetos
      - id: kr-hub-2
        title: Membros ativos por semana
        current: 3
        target: 3
        unit: pessoas
  - id: o-hub-2
    title: O Claude mantém os projetos atualizados
    key_results:
      - id: kr-hub-3
        title: Projetos com memória do Claude atualizada no mês
        current: 2
        target: 5
risks:
  - id: r-hub-1
    title: O hub virar mais uma ferramenta esquecida
    impact: alto
    probability: medio
    mitigation: Ritual quinzenal de prioridades + relatório do Claude toda segunda.
    status: aberto
  - id: r-hub-2
    title: Conflitos de edição entre interface e Claude
    impact: medio
    probability: baixo
    mitigation: Arquivos pequenos por projeto, atividade em JSONL append-only e sincronização git.
    status: mitigado
phases:
  - id: f-hub-1
    title: Planejamento
    status: concluida
    goal: Definir arquitetura, modelo de dados e escopo.
    start: 2026-12-10
    end: 2026-12-10
    tasks:
      - id: t-hub-1
        title: Desenhar arquitetura "arquivos como banco de dados"
        status: done
        assignee: claude
      - id: t-hub-2
        title: Definir modelo de dados de projetos, fases e tarefas
        status: done
        assignee: claude
  - id: f-hub-2
    title: Fundação & design
    status: concluida
    goal: Base técnica e linguagem visual premium.
    start: 2026-12-10
    end: 2026-12-11
    tasks:
      - id: t-hub-3
        title: Design system (tema escuro/claro, vidro, tipografia)
        status: done
        assignee: claude
      - id: t-hub-4
        title: Gerador de ícones únicos por projeto
        status: done
        assignee: claude
      - id: t-hub-5
        title: Camada de dados (leitura e escrita dos arquivos)
        status: done
        assignee: claude
  - id: f-hub-3
    title: Experiência do hub
    status: em-andamento
    goal: Todas as telas para pensar, priorizar e executar.
    start: 2026-12-11
    end: 2026-12-20
    tasks:
      - id: t-hub-6
        title: Visão geral, projetos (galeria + Kanban) e página do projeto
        status: done
        assignee: claude
      - id: t-hub-7
        title: Matriz de prioridades, roadmap e estratégia
        status: done
        assignee: claude
      - id: t-hub-8
        title: Revisar textos e fluxos com o grupo
        status: doing
        assignee: ana
        due: 2026-12-18
      - id: t-hub-9
        title: Identidade visual própria (logo do grupo)
        status: todo
        assignee: carla
        due: 2026-12-20
  - id: f-hub-4
    title: Claude no time
    status: em-andamento
    goal: O Claude lê e atualiza os projetos pelos arquivos.
    start: 2026-12-11
    end: 2026-12-22
    tasks:
      - id: t-hub-10
        title: CLAUDE.md, skills e CLI do hub
        status: done
        assignee: claude
      - id: t-hub-11
        title: Primeiro relatório semanal com /relatorio-hub
        status: todo
        assignee: claude
        due: 2026-12-21
  - id: f-hub-5
    title: No ar
    status: em-andamento
    goal: Hospedar para todo o grupo acessar.
    start: 2026-12-21
    end: 2027-01-31
    tasks:
      - id: t-kc5sckb5
        title: Preparar publicação (GitHub como armazenamento, Render e Railway)
        status: done
        assignee: claude
        due: 2026-12-11
        notes: Ver docs/DEPLOY.md. render.yaml (plano gratuito), railway.json e /api/saude prontos.
      - id: t-uzfvct84
        title: Gerar versão estática para o GitHub Pages
        status: done
        assignee: claude
        due: 2026-12-11
        notes: Workflow .github/workflows/pages.yml publica a cada push na main (somente leitura, botão "Editar no GitHub").
      - id: t-hub-12
        title: Escolher hospedagem (VPS, Railway ou Render) e configurar HUB_URL
        status: todo
        assignee: bruno
        due: 2027-01-10
        notes: Opções prontas — GitHub Pages (somente leitura, grátis, ativar em Settings → Pages) ou Render gratuito com edição pela interface.
      - id: t-hub-13
        title: Ativar senha de edição e sincronização git
        status: todo
        assignee: bruno
        notes: Criar token fine-grained (Contents read/write) e preencher HUB_GIT_TOKEN e HUB_PASSCODE no painel.
      - id: t-hub-14
        title: Cadastrar todos os projetos reais do grupo
        status: todo
---

## Visão

Um **lugar só** para o grupo pensar, priorizar e executar suas criações — bonito o suficiente para dar
vontade de abrir todo dia, e sério o suficiente para impulsionar os projetos.

## Problema

Ideias espalhadas em conversas, documentos soltos e memória. Ninguém sabe ao certo o que é prioridade,
em que pé cada projeto está ou o que foi decidido.

## Proposta

- Cada ideia ganha **uma página com link próprio** e um **ícone único**.
- Projetos têm **fases, tarefas, objetivos e riscos** — e o progresso é calculado sozinho.
- A **matriz de prioridades** mostra visualmente onde investir energia.
- O **Claude** trabalha junto: lê os arquivos do projeto, atualiza etapas e mantém a memória viva.

## Como funciona

```mermaid
flowchart LR
    A[💡 Ideia] --> B[Página no hub]
    B --> C{Priorização}
    C -->|foco| D[Fases e tarefas]
    D --> E[Execução]
    E --> F[✓ Entrega]
    G[Claude] -.lê e atualiza.-> B
    G -.-> D
```

## Sucesso significa…

- O grupo abre o hub antes de abrir qualquer outra ferramenta
- Toda decisão importante está registrada
- Nenhum projeto P0 fica uma semana sem atualização
