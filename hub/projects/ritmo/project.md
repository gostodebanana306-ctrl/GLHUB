---
title: Ritmo
tagline: App de hábitos em grupo — constância vira jogo coletivo.
status: planejamento
priority: P1
scores:
  impacto: 4
  esforco: 4
  confianca: 3
owner: bruno
members:
  - bruno
  - carla
  - claude
tags:
  - app
  - exemplo
pillar: audiencia
icon:
  glyph: ondas
created: 2026-11-28
updated: 2026-12-09
start: 2026-12-15
due: 2027-03-15
objectives:
  - id: o-rt-1
    title: Validar que grupos mantêm hábitos juntos
    key_results:
      - id: kr-rt-1
        title: Entrevistas com potenciais usuários
        current: 6
        target: 12
        unit: entrevistas
      - id: kr-rt-2
        title: Lista de espera
        current: 48
        target: 200
        unit: pessoas
risks:
  - id: r-rt-1
    title: Mercado saturado de apps de hábito
    impact: alto
    probability: alto
    mitigation: Focar no diferencial social (grupos pequenos, compromisso público).
    status: aberto
  - id: r-rt-2
    title: Escopo crescer demais antes do MVP
    impact: medio
    probability: medio
    mitigation: MVP com 3 funcionalidades, decidido no doc de escopo.
    status: aberto
phases:
  - id: f-rt-1
    title: Descoberta
    status: em-andamento
    goal: Entender como grupos mantêm (e abandonam) hábitos.
    start: 2026-11-28
    end: 2026-12-20
    tasks:
      - id: t-rt-1
        title: Roteiro de entrevistas
        status: done
        assignee: carla
      - id: t-rt-2
        title: Realizar 12 entrevistas
        status: doing
        assignee: carla
        due: 2026-12-18
      - id: t-rt-3
        title: Síntese das entrevistas (pedir ao Claude)
        status: todo
        assignee: claude
        due: 2026-12-20
  - id: f-rt-2
    title: MVP
    status: pendente
    goal: Grupos de até 6 pessoas, check-in diário, sequência coletiva.
    start: 2027-01-05
    end: 2027-02-20
    tasks:
      - id: t-rt-4
        title: Protótipo navegável
        status: todo
        assignee: carla
      - id: t-rt-5
        title: Backend de grupos e check-ins
        status: todo
        assignee: bruno
      - id: t-rt-6
        title: Notificações de sequência
        status: todo
        assignee: bruno
  - id: f-rt-3
    title: Beta fechado
    status: pendente
    start: 2027-02-20
    end: 2027-03-15
    tasks:
      - id: t-rt-7
        title: Convidar 5 grupos da lista de espera
        status: todo
---

## Visão

Hábitos são mais fáceis **juntos**. O Ritmo transforma a constância em um jogo coletivo: o grupo
mantém uma sequência compartilhada — se um falha, todos sentem.

## Problema

Apps de hábito são solitários. A motivação some na segunda semana.

## Proposta

- Grupos pequenos (até 6 pessoas)
- Check-in diário em 2 segundos
- Sequência coletiva + mural de incentivo

> Pergunta-chave da descoberta: **o que faz alguém voltar no dia 15?**
