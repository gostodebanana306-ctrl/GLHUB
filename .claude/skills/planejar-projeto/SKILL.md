---
name: planejar-projeto
description: Planeja um projeto do GLHUB de ponta a ponta — fases com objetivos e datas, tarefas com responsáveis e prazos, OKRs e mapa de riscos — escrevendo no project.md. Use para "planeja o projeto X", "quebra em etapas", "/planejar-projeto".
argument-hint: "<slug do projeto> [orientações]"
---

# /planejar-projeto — do conceito ao plano

Pedido: **$ARGUMENTS** (o primeiro termo é o slug; o resto são orientações do grupo).

## Passos

1. **Leia tudo do projeto:** `npm run -s hub -- show <slug>`, o `project.md` inteiro, `CLAUDE.md` da pasta,
   documentos em `docs/` e a conversa em `activity.jsonl`. Leia também `hub/hub.yml` (quem existe e seus papéis)
   e `hub/strategy.md`. Se o slug não existir, liste os projetos e pergunte.
2. **Desenhe o plano** (pense antes de escrever):
   - 3 a 6 **fases** sequenciais, cada uma com `goal` (entrega clara) e `start`/`end` realistas a partir de hoje
     (ou de `start` do projeto). A última fase entrega algo para pessoas reais.
   - 3 a 6 **tarefas** por fase, começando com verbo, cabendo em 1–3 dias. Responsáveis pelos papéis em `hub.yml`;
     tarefas de pesquisa, síntese, rascunho e análise podem ser do `claude`. Prazos dentro da fase.
   - 1 a 3 **objetivos** com resultados-chave mensuráveis (`current: 0`, `target` realista, `unit`).
   - 2 a 4 **riscos** com impacto, probabilidade e mitigação concreta.
3. **Preserve o que já existe:** se já há fases/tarefas, integre (mantenha ids, status e responsáveis),
   não substitua. Gere ids novos com `npm run -s hub -- id f-` etc.
4. **Atualize metadados:** `status: planejamento` (se estava `ideia`), `start`/`due` coerentes com as fases,
   `members` incluindo os responsáveis, `scores` se o plano mudou sua visão do esforço. `updated` = hoje.
5. **Documento do plano:** crie `docs/plano.md` (frontmatter `title: Plano do projeto`, `updated`, `author: claude`) com
   a lógica do plano e um diagrama:
   ```mermaid
   gantt
     dateFormat YYYY-MM-DD
     section Fases
     Descoberta :done, 2026-12-01, 2026-12-15
   ```
   (ou um `flowchart` da jornada). Explique as escolhas e o caminho crítico.
6. **Memória:** atualize `CLAUDE.md` da pasta (decisões de planejamento com data, próximos passos).
7. **Registre e valide:** `npm run -s hub -- log <slug> claude "planejou o projeto em **N fases** e M tarefas"` e
   `npm run -s hub -- check` (corrija até não haver erros).
8. **Responda** com a jornada em uma linha (Fase 1 → Fase 2 → …), as primeiras 3 tarefas a atacar e dúvidas.
