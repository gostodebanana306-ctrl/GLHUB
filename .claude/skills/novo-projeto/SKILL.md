---
name: novo-projeto
description: Transforma uma ideia em um projeto no GLHUB — cria a pasta em hub/projects, escreve visão, problema e proposta, sugere prioridade, pilar e ícone. Use quando alguém disser "nova ideia", "cria um projeto", "/novo-projeto".
argument-hint: "<descrição da ideia>"
---

# /novo-projeto — da ideia à página

Ideia recebida: **$ARGUMENTS**

## Passos

1. **Entenda o contexto do hub** antes de escrever:
   - `npm run -s hub -- status` (o que já existe — evite duplicar uma ideia existente; se for parecida, pergunte)
   - Leia `hub/strategy.md` (pilares e objetivos) e `hub/hub.yml` (membros).
2. **Crie a pasta:** `npm run -s hub -- new "<Título curto e marcante>" <autor>` — use como autor o membro que pediu,
   se souber; senão `claude`. Anote o slug impresso.
3. **Edite `hub/projects/<slug>/project.md`:**
   - `tagline`: uma frase — o que é, para quem, por quê.
   - `status: ideia` (ou `planejamento` se a pessoa já quer executar).
   - `scores` honestos (1–5) e `priority` coerente com o ICE (≥60 P0, ≥36 P1, ≥16 P2, senão P3).
   - `pillar`: o pilar de `strategy.md` que a ideia mais serve (ou omita, se for experimento livre).
   - `tags`: 2–4 tags curtas. `icon`: escolha um `glyph` que combine com a ideia (veja CLAUDE.md) e,
     se fizer sentido, um `hue` (0–359) que evoque o tema.
   - Corpo: seções **Visão**, **Problema**, **Proposta**, **Sucesso significa…**, **Perguntas em aberto**.
     Seja concreto e inspirador; não invente dados.
4. **Memória:** preencha `hub/projects/<slug>/CLAUDE.md` com contexto, a ideia original (citação curta) e próximos passos
   (normalmente: responder perguntas em aberto e rodar `/planejar-projeto <slug>`).
5. **Registre:** `npm run -s hub -- log <slug> claude "estruturou a ideia: visão, problema e proposta; sugeriu prioridade **Px**"`
6. **Valide:** `npm run -s hub -- check`.
7. **Responda** ao grupo com: link `/p/<slug>`, resumo em 3 linhas, prioridade sugerida e o porquê, e as perguntas em aberto.
