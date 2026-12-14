# GLHUB

**O hub de criações e projetos do grupo** — onde cada ideia ganha uma página, um ícone e um ritmo, e o Claude
trabalha junto como membro do time.

![Visão geral](docs/img/visao-geral.jpg)

## O que dá para fazer

| | |
|---|---|
| 💡 **Ideias com página própria** | Cada projeto tem um link indexável (`/p/<slug>`), ícone gerado e imagem de compartilhamento. |
| 🧭 **Estratégia** | Visão, pilares, OKRs e princípios do grupo — com os projetos ligados a cada pilar. |
| 🎯 **Prioridades** | Matriz Impacto × Esforço arrastável + ranking ICE com sugestão de prioridade. |
| 🛤️ **Execução** | Jornada de fases, tarefas com responsável e prazo, quadro Kanban, progresso calculado sozinho. |
| 📅 **Roadmap** | Linha do tempo (Gantt) de todas as fases de todos os projetos. |
| 📄 **Documentos e anexos** | Editor Markdown com pré-visualização, modelos (briefing, ata, decisão) e diagramas Mermaid. |
| 💬 **Conversa** | Comentários com @menções e linha do tempo de tudo que acontece no projeto. |
| ✦ **Claude no time** | Memória por projeto, skills (`/evoluir-projeto`, `/planejar-projeto`…) e briefing para qualquer chat. |
| ✨ **Detalhes** | Paleta de comandos (⌘K), tema claro/escuro, atualização ao vivo, confete ao concluir, responsivo. |

<table><tr>
<td><img src="docs/img/execucao.jpg" alt="Execução"/></td>
<td><img src="docs/img/prioridades.jpg" alt="Prioridades"/></td>
</tr><tr>
<td><img src="docs/img/projeto.jpg" alt="Projeto"/></td>
<td><img src="docs/img/roadmap.jpg" alt="Roadmap"/></td>
</tr></table>

## Começando

Requer Node.js 20+.

```bash
npm install
npm run dev
```

Abra http://localhost:3000, clique em **Quem é você?** e escolha seu nome. Para trocar os membros de exemplo pelos
do grupo, vá em **Equipe → Gerenciar equipe**. Os projetos marcados com a tag `exemplo` podem ser removidos em
**Detalhes → Remover do hub**.

## Como funciona: arquivos são o banco de dados

Tudo vive em `hub/`, em Markdown + YAML — legível por humanos, versionado no git e editável pelo Claude:

```
hub/
├── hub.yml                    membros do grupo
├── strategy.md                visão, pilares, OKRs
└── projects/<slug>/
    ├── project.md             status, prioridade, fases, tarefas, OKRs, riscos + descrição
    ├── CLAUDE.md              memória do Claude para este projeto
    ├── activity.jsonl         comentários e eventos
    ├── docs/*.md              documentos
    └── files/                 anexos
```

A interface e o Claude editam **os mesmos arquivos**. A página **Guia Claude**, dentro do hub, explica o ciclo completo.

## Trabalhando com o Claude

No [Claude Code](https://claude.com/claude-code), dentro deste repositório:

| Comando | O que faz |
|---|---|
| `/novo-projeto "ideia"` | Estrutura uma ideia em projeto: visão, problema, proposta, prioridade, ícone |
| `/planejar-projeto <slug>` | Cria fases, tarefas, OKRs, riscos e um documento de plano com diagrama |
| `/evoluir-projeto <slug>` | Itera a etapa atual: atualiza estado, produz entregáveis, responde @claude, atualiza a memória |
| `/relatorio-hub` | Relatório do hub inteiro com recomendação de foco |

O `CLAUDE.md` na raiz ensina o Claude o formato e as regras. Sem Claude Code? Na aba **Memória Claude** de qualquer
projeto há o botão **Copiar briefing para o Claude**, para colar no claude.ai.

CLI do hub (usado pelo Claude e por você):

```bash
npm run hub -- status          # panorama + pedidos pendentes ao @claude
npm run hub -- check           # valida todos os arquivos
npm run hub -- show <slug>     # projeto completo com ids
```

## Colaborando com o seu Claude

Qualquer pessoa do grupo pode criar e atualizar projetos pelo próprio Claude Code: veja [`docs/COLABORAR.md`](docs/COLABORAR.md).

## Colocando no ar para o grupo

**Guia passo a passo: [`docs/DEPLOY.md`](docs/DEPLOY.md).**

**Jeito mais simples: GitHub Pages.** O workflow `.github/workflows/pages.yml` publica o hub como site estático
(somente leitura) em `https://<usuario>.github.io/<repositorio>/` a cada push na `main`. Para ativar:
*Settings → Pages → Source: GitHub Actions*. Para editar, o Claude ou o grupo alteram `hub/` (cada projeto tem o botão
"Editar no GitHub"). Localmente, `npm run build:pages` gera o site em `out/`.

**Com edição pela interface: servidor.**

O repositório do GitHub funciona como banco de dados: o servidor clona o repo ao subir, cada edição na interface
vira um commit enviado à `main`, e as mudanças do Claude chegam por `git pull` a cada minuto. Por isso o hub roda
até em hospedagem gratuita sem disco permanente, como o Render (`render.yaml` pronto). O Railway também funciona (`railway.json`).

| Variável | Para quê |
|---|---|
| `HUB_GIT_REPO` + `HUB_GIT_TOKEN` | Liga o modo "dados no GitHub" (token fine-grained, *Contents: read and write*) |
| `HUB_PASSCODE` | Senha para editar. Sem ela, quem acessa edita. A leitura continua pública |
| `HUB_URL` | Domínio próprio (no Render e no Railway o endereço é detectado sozinho) |
| `HUB_NOINDEX=1` | Esconde o hub dos buscadores (os links continuam funcionando) |
| `HUB_GIT_SYNC=1` | Alternativa: servidor com disco próprio rodando dentro de um clone do repo |

O estado da sincronização aparece em `/api/saude`.

## Desenvolvimento

Next.js 16 (App Router) · React 19 · TypeScript · CSS próprio com design tokens · sem banco de dados.
Planejamento e arquitetura em [`docs/PLANO.md`](docs/PLANO.md). `npm run typecheck` e `npm run build` antes de enviar mudanças.
