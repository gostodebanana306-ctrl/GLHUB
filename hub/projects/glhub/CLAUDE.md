# Memória do projeto: GLHUB

> Memória de trabalho do Claude para este projeto. Carregada automaticamente pelo Claude Code
> ao trabalhar nesta pasta. Curta, atual e objetiva.

## Contexto

- O GLHUB é o hub de projetos do grupo; este projeto acompanha a construção do próprio hub.
- Stack: Next.js 16 (App Router), React 19, TypeScript, CSS próprio. Dados em `hub/` (Markdown + YAML).
- O grupo fala português (Brasil). Toda a interface e os documentos são em PT-BR.

## Decisões

- 2026-12-10 — Arquivos como banco de dados (em vez de Postgres/Supabase): o Claude edita direto, tudo versionado.
- 2026-12-10 — Ícones generativos determinísticos a partir do slug (sem upload de imagem obrigatório).
- 2026-12-11 — Atividade em `activity.jsonl` (append-only) para reduzir conflitos de merge.
- 2026-12-11 — Publicação: o repositório GitHub é o armazenamento (`HUB_GIT_REPO`). O servidor clona a `main`,
  faz commit/push de cada edição e puxa a cada 60 s. Permite o Render gratuito. Em conflito, `activity.jsonl` usa
  merge=union e, no restante, a edição da interface prevalece. Guia: `docs/DEPLOY.md`.
- 2026-12-11 — Também há versão estática (GitHub Pages, `HUB_STATIC=1`), somente leitura, publicada a cada push na `main`.
  É o caminho mais simples para começar; edição pela interface exige o modo servidor.

- 2026-12-14 — Rodada de usabilidade: "Por onde começar" na página inicial, selo Exemplo, filtros compactos e rótulos sem jargão.
  Retorno recebido: nota 7, com a parte inicial elogiada.

- 2026-12-14 — Projetos e membros de exemplo removidos a pedido do grupo; números fictícios zerados.

## Próximos passos sugeridos

- Merge do código na `main` e ativar o Pages (Settings → Pages → Source: GitHub Actions).
- Cadastrar as pessoas reais do grupo em `hub/hub.yml` e os projetos reais.
- Se o grupo quiser editar pela interface: criar o serviço no Render (Blueprint), com token e `HUB_PASSCODE`.
- Depois do deploy: conferir `/api/saude` e compartilhar o link com o grupo.
- Rodar `/relatorio-hub` toda segunda-feira.
