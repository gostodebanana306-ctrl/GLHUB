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

## Próximos passos sugeridos

- Hospedar o hub (fase "No ar") e ativar `HUB_PASSCODE` + `HUB_GIT_SYNC`.
- Rodar `/relatorio-hub` toda segunda-feira.
- Cadastrar os projetos reais do grupo e arquivar os exemplos.
