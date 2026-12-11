---
title: Loja de Presets
tagline: Presets e templates digitais do grupo — nosso primeiro produto com receita.
status: execucao
priority: P1
scores:
  impacto: 4
  esforco: 2
  confianca: 4
owner: carla
members:
  - carla
  - ana
tags:
  - produto
  - receita
  - exemplo
pillar: receita
icon:
  glyph: prisma
created: 2026-11-15
updated: 2026-12-08
start: 2026-11-18
due: 2026-12-23
objectives:
  - id: o-lp-1
    title: Primeiras vendas antes do Natal
    key_results:
      - id: kr-lp-1
        title: Vendas
        current: 0
        target: 30
        unit: vendas
      - id: kr-lp-2
        title: Pacotes prontos
        current: 2
        target: 3
        unit: pacotes
risks:
  - id: r-lp-1
    title: Atrasar e perder a janela de fim de ano
    impact: alto
    probability: medio
    mitigation: Lançar com 2 pacotes se o terceiro não ficar pronto.
    status: aberto
phases:
  - id: f-lp-1
    title: Produção dos pacotes
    status: em-andamento
    start: 2026-11-18
    end: 2026-12-12
    tasks:
      - id: t-lp-1
        title: Pacote "Noite urbana"
        status: done
        assignee: carla
      - id: t-lp-2
        title: Pacote "Verão analógico"
        status: done
        assignee: carla
      - id: t-lp-3
        title: Pacote "Minimal"
        status: review
        assignee: carla
        due: 2026-12-12
  - id: f-lp-2
    title: Loja e lançamento
    status: em-andamento
    start: 2026-12-05
    end: 2026-12-23
    tasks:
      - id: t-lp-4
        title: Página de vendas
        status: doing
        assignee: ana
        due: 2026-12-09
      - id: t-lp-5
        title: Fotos de antes/depois
        status: todo
        assignee: carla
        due: 2026-12-15
      - id: t-lp-6
        title: Post de lançamento
        status: todo
        assignee: ana
        due: 2026-12-19
---

## Visão

Nosso primeiro produto que **paga as contas**: pacotes de presets e templates com a estética do grupo.

## Estratégia

1. Lançar pequeno, antes do Natal
2. Medir o que vende
3. Reinvestir no próximo pacote
