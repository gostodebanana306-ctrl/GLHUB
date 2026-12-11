---
name: evoluir-projeto
description: Itera a etapa atual de um projeto do GLHUB — lê estado, conversa e documentos; atualiza fases e tarefas, produz entregáveis que o Claude pode fazer, responde pedidos @claude e atualiza a memória. Use para "atualiza o projeto X", "o que falta em X", "avança X", "/evoluir-projeto".
argument-hint: "<slug do projeto> [o que mudou / foco]"
---

# /evoluir-projeto — um ciclo de trabalho no projeto

Pedido: **$ARGUMENTS** (primeiro termo = slug; o resto é contexto do grupo — ex.: "terminamos as entrevistas").

## 1. Situação (leia antes de mexer)

- `npm run -s hub -- show <slug>` — fases, tarefas com ids, atrasos, pedidos pendentes ao @claude.
- `project.md`, `CLAUDE.md` da pasta (sua memória), `docs/`, e a conversa recente em `activity.jsonl`.
- Compare a memória com o estado atual: o que mudou desde a última iteração?

## 2. Atualize o estado com base em fatos

- Aplique o que o grupo informou no pedido ou nos comentários (ex.: tarefa feita → `done`; nova informação → descrição/KRs).
- Coerência: fases concluídas quando todas as tarefas estão `done`; próxima fase vira `em-andamento` quando começa.
- Se o projeto inteiro foi entregue, proponha `status: concluido` (pergunte antes, se não foi dito).
- Riscos: marque `mitigado` o que deixou de ameaçar; acrescente riscos novos percebidos.
- Ajuste tarefas futuras se o aprendizado mudou o plano (adicione/reordene; não apague trabalho de outros).

## 3. Faça o que você pode fazer

Para cada tarefa atribuída a `claude` (ou pedido @claude) que dá para cumprir com o que está no repositório:
produza o entregável como documento em `docs/<slug-do-doc>.md` (síntese, rascunho, roteiro, análise, checklist,
comparação, plano de lançamento…), depois marque a tarefa como `review` (para o grupo validar) ou `done`, e cite o
documento no log. Não finja ter feito o que depende do mundo externo.

## 4. Converse

- Responda cada pedido @claude pendente: `npm run -s hub -- log <slug> claude "<resposta>" comment`.
- Se algo bloqueia (decisão, informação), pergunte mencionando quem decide: `@ana, …`.

## 5. Feche o ciclo

1. Atualize `updated` no `project.md`.
2. Reescreva a memória (`CLAUDE.md` da pasta): Contexto atual, Decisões (com data), **Próximos passos sugeridos**.
3. `npm run -s hub -- log <slug> claude "<resumo do ciclo em 1 linha, com **destaques**>"`
4. `npm run -s hub -- check` até não haver erros.
5. Responda ao grupo: progresso antes → depois, o que você fez, o que precisa deles (com nomes), próximos 3 passos.
