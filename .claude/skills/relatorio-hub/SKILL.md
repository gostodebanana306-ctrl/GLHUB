---
name: relatorio-hub
description: Gera o relatório do GLHUB inteiro — o que avançou, o que está em risco, prazos, carga da equipe, pedidos pendentes e recomendação de foco/prioridades. Salva como documento e registra no hub. Use para "relatório", "como estamos", "status geral", "/relatorio-hub".
argument-hint: "[período ou foco opcional]"
---

# /relatorio-hub — visão do hub inteiro

Foco opcional: **$ARGUMENTS**

## Passos

1. **Colete:** `npm run -s hub -- status`, `hub/strategy.md`, `hub/hub.yml` e, para cada projeto ativo
   (planejamento/execucao/revisao), `npm run -s hub -- show <slug>` e a memória `CLAUDE.md` da pasta.
   Considere as atividades dos últimos 7–14 dias em cada `activity.jsonl`.
2. **Analise:**
   - Avanços do período (tarefas concluídas, fases fechadas, entregas).
   - Saúde: atrasos, riscos altos abertos, projetos parados (sem atividade há mais de 7 dias), prazos nas próximas 2 semanas.
   - Carga por pessoa (tarefas abertas por responsável) — aponte sobrecarga.
   - Alinhamento estratégico: projetos por pilar, progresso dos OKRs do grupo, projetos sem pilar.
   - Prioridades: compare `priority` declarada com o ICE (impacto × confiança × (6 − esforço)); aponte desalinhamentos.
3. **Recomende:** no máximo **3 focos** para as próximas duas semanas, o que pausar ou cortar, e decisões que o grupo
   precisa tomar (com quem decide).
4. **Salve o relatório** como documento no projeto do próprio hub:
   `hub/projects/glhub/docs/relatorio-AAAA-MM-DD.md` (frontmatter `title: Relatório do hub — DD/MM`, `updated`, `author: claude`).
   Estrutura: Resumo (3 linhas) · Destaques · Atenção · Por projeto (tabela: projeto, status, progresso, próximo passo) ·
   Equipe · Estratégia & OKRs · Recomendações. Inclua um diagrama mermaid `pie` da distribuição por status.
   Se o projeto `glhub` não existir, salve em `docs/relatorios/` na raiz.
5. **Registre:** `npm run -s hub -- log glhub claude "publicou o **relatório do hub** de DD/MM — focos: A, B, C"`.
   Não altere prioridades sozinho: sugira em comentários (`log <slug> claude "…" comment`) nos projetos afetados.
6. `npm run -s hub -- check` e responda com o resumo e os 3 focos.
