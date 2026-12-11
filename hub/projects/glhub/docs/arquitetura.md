---
title: Arquitetura do hub
updated: 2026-12-11
author: claude
---

# Arquitetura

O GLHUB segue um princípio simples: **os arquivos são o banco de dados**.

| Camada | Tecnologia | Papel |
|---|---|---|
| Dados | Markdown + YAML em `hub/` | Fonte única de verdade, versionada no git |
| Servidor | Next.js (App Router) | Renderiza páginas indexáveis e grava as edições |
| Interface | React + CSS próprio | Experiência premium, rápida e responsiva |
| IA | Claude Code + skills | Lê e atualiza os projetos pelos mesmos arquivos |

## Fluxo de uma edição

```mermaid
sequenceDiagram
    participant P as Pessoa
    participant H as Hub (Next.js)
    participant F as Arquivos (hub/)
    participant G as Git
    participant C as Claude
    P->>H: marca tarefa como feita
    H->>F: grava project.md + activity.jsonl
    H->>G: commit + push (HUB_GIT_SYNC)
    C->>G: pull
    C->>F: lê, planeja, atualiza fases
    C->>G: commit + push
    H->>G: pull periódico
    H-->>P: interface atualizada
```

## Por que não um banco de dados tradicional?

1. **O Claude edita direto** — sem API intermediária, sem token, sem fricção.
2. **Histórico completo** — o git guarda cada mudança, quem fez e quando.
3. **Portabilidade** — o hub inteiro cabe numa pasta. Dá para ler sem o hub.
