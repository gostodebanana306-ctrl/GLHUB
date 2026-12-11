# Colocando o GLHUB no ar

Existem duas formas. Dá para começar pela primeira e migrar para a segunda depois, porque os dados são os mesmos (`hub/`).

| | **GitHub Pages** (site estático) | **Servidor** (Render ou Railway) |
|---|---|---|
| Custo | Grátis | Grátis (Render, hiberna) ou ≈ US$ 5/mês |
| Configuração | 1 clique nas configurações do repositório | Conta na hospedagem + token |
| Ver projetos, roadmap, prioridades e documentos | ✅ | ✅ |
| Editar pela interface (tarefas, comentários, uploads) | ❌ somente leitura | ✅ |
| Como as mudanças entram | Claude ou o grupo editam `hub/` e enviam à `main`; o site se atualiza em cerca de 1 minuto | Pela interface ou pelo git |

## Opção 1 — GitHub Pages (mais simples)

O workflow `.github/workflows/pages.yml` gera o hub como HTML a cada push na `main` e publica em
**`https://<usuario>.github.io/<repositorio>/`**. Para este repositório, o endereço é
`https://gostodebanana306-ctrl.github.io/GLHUB/`.

1. O código precisa estar na `main`: faça o merge do pull request do GLHUB.
2. No GitHub, abra o repositório e vá em **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Em **Actions**, rode o workflow **"Publicar no GitHub Pages"** (*Run workflow*) ou faça qualquer push na `main`.
   Em 1 a 2 minutos o site está no ar.

Como funciona no dia a dia:
- A página de cada projeto tem o botão **"Editar no GitHub"**, que abre o `project.md` no editor do próprio GitHub.
  Ao salvar (commit na `main`), o site é atualizado sozinho.
- Peça ao Claude ("/evoluir-projeto ritmo", "/relatorio-hub"…). Quando as mudanças dele chegam à `main`, o site é atualizado.
- O GitHub Pages gratuito exige repositório **público**, então tudo o que está em `hub/` fica visível.
  Para um hub privado, use a opção 2 com o repositório privado, ou o Pages privado dos planos pagos do GitHub.

Para testar localmente: `npm run build:pages` gera o site em `out/`.

## Opção 2 — Servidor com edição pela interface

O próprio repositório do GitHub é o banco de dados:

```
  navegador ──► servidor GLHUB ──(commit + push a cada edição)──► GitHub (branch main)
                     ▲                                                │
                     └────────────(pull a cada 60 s)──────────────────┘
                                                          ▲
                                     Claude / vocês editando hub/ e dando push
```

- Ao subir, o servidor **clona** o repositório e passa a ler e gravar nesse clone.
- Cada edição feita na interface vira um **commit** (`hub: …`) enviado ao GitHub em poucos segundos.
- A cada minuto ele **puxa** o que chegou de fora, como as edições do Claude, e a interface se atualiza sozinha.
- Como os dados nunca ficam só no disco do servidor, dá para usar hospedagem **gratuita**, sem disco permanente.
- Em conflito, o registro de atividades junta as duas versões. Num trecho editado dos dois lados, vale a edição feita pela interface; a outra versão continua no histórico do git.

### Antes de começar

1. **O código precisa estar na `main`.** A hospedagem lê a branch `main`. Faça o merge do pull request do GLHUB.
2. **Visibilidade.** Se o repositório for **público**, qualquer pessoa vê os projetos, documentos e anexos no GitHub.
   Para deixá-lo privado: GitHub → repositório → *Settings* → *General* → *Danger Zone* → *Change visibility*.
   O hub continua funcionando, porque o servidor usa um token.
3. **Crie um token do GitHub** só para este repositório:
   GitHub → foto → *Settings* → *Developer settings* → *Personal access tokens* → **Fine-grained tokens** → *Generate new token*
   - *Repository access*: **Only select repositories** → escolha o GLHUB
   - *Permissions* → *Repository permissions* → **Contents: Read and write**
   - Anote a data de validade para renovar o token antes que ele expire.
   - Copie o token (`github_pat_…`). Ele vai **só** no painel da hospedagem: nunca no código nem no chat.

### Render (gratuito)

1. Crie uma conta em [render.com](https://render.com) entrando com o GitHub.
2. *New* → **Blueprint** → escolha o repositório GLHUB. O Render lê o `render.yaml` da raiz.
3. Ele vai pedir os valores secretos:
   - `HUB_GIT_TOKEN`: o token criado acima
   - `HUB_PASSCODE`: uma senha para **editar** o hub. Quem não tiver a senha só visualiza. Recomendado, já que o link é público.
4. *Apply*. O primeiro build leva de 3 a 6 minutos. O endereço fica como `https://glhub-xxxx.onrender.com`.
5. Abra `https://…onrender.com/api/saude`. Deve aparecer `"ok": true` e `"mode": "repositorio"`.

**Sobre o plano gratuito:** o serviço **hiberna após 15 minutos sem visitas**, e a primeira visita depois disso leva
cerca de 1 minuto para acordar. Nada se perde: antes de desligar, o servidor envia as edições pendentes ao GitHub.
Para mantê-lo sempre acordado, um monitor gratuito (por exemplo, UptimeRobot) pode visitar `/api/saude` a cada
5 minutos. As 750 horas mensais do plano gratuito cobrem um serviço ligado o mês inteiro.

Se o repositório não se chamar `gostodebanana306-ctrl/GLHUB`, ajuste `HUB_GIT_REPO` no `render.yaml` ou no painel.

### Railway (≈ US$ 5/mês, sem hibernação)

1. [railway.com](https://railway.com) → *New Project* → **Deploy from GitHub repo** → GLHUB. O `railway.json` já configura o build.
2. Em *Variables*, adicione:
   `HUB_GIT_REPO=https://github.com/gostodebanana306-ctrl/GLHUB.git`, `HUB_GIT_BRANCH=main`,
   `HUB_GIT_TOKEN=<token>` e `HUB_PASSCODE=<senha>`.
3. *Settings* → *Networking* → **Generate Domain**.

## Domínio próprio (opcional)

Configure o domínio no painel da hospedagem e defina `HUB_URL=https://hub.seudominio.com`, para que os links
indexáveis, o sitemap e as imagens de compartilhamento usem esse endereço. No Render e no Railway, sem `HUB_URL`, o endereço é
detectado sozinho. Para tirar o hub dos buscadores, mantendo os links funcionando, use `HUB_NOINDEX=1`.

## Como o Claude atualiza o hub no ar

O site mostra o que está na `main`. Então:

- **Claude Code no seu computador** (no clone do repositório): peça a mudança, por exemplo "/evoluir-projeto ritmo", e depois
  peça para ele fazer commit e push na `main`. Em até 1 minuto aparece no hub.
- **Claude Code na nuvem** (claude.ai/code): ele trabalha numa branch própria. Faça o merge do pull request na `main`
  ou peça explicitamente para enviar direto na `main`.
- Antes de começar, rode `git pull`. O hub também faz commits na `main`, como comentários e tarefas do grupo.

Mudanças **só em `hub/`** não reconstroem o site, porque o servidor já as puxa sozinho. Mudanças no código (`src/`)
disparam um novo deploy automaticamente.

## Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `HUB_GIT_REPO` | URL https do repositório. Liga o modo "dados no GitHub". |
| `HUB_GIT_TOKEN` | Token fine-grained com *Contents: read and write*. Secreto. |
| `HUB_GIT_BRANCH` | Branch dos dados (padrão `main`). |
| `HUB_GIT_PULL_INTERVAL` | Segundos entre cada busca de novidades (padrão 60). |
| `HUB_PASSCODE` | Senha para editar. Sem ela, qualquer pessoa com o link edita. |
| `HUB_URL` | Endereço público, se usar domínio próprio. |
| `HUB_NOINDEX` | `1` esconde o hub dos buscadores. |
| `HUB_DATA_DIR` | Onde fica o clone (padrão `.hub-data`). No Railway, com volume, aponte para o volume. |
| `HUB_STATIC` | `1` gera o site estático do GitHub Pages (o workflow já define). |
| `HUB_BASE_PATH` | Subcaminho do site estático, ex.: `/GLHUB` (o workflow descobre sozinho). |

## Problemas comuns

- **`/api/saude` mostra `lastError`**: veja a mensagem, que nunca inclui o token. Os casos mais comuns são token expirado ou sem
  permissão de escrita (`403`), ou branch errada.
- **Não sobe e o log diz "não foi possível clonar"**: confira `HUB_GIT_REPO` e se o token dá acesso a esse repositório.
- **Edição do Claude não aparece**: confirme que o commit chegou à `main`, espere 1 minuto e recarregue.
- **Anexos grandes**: cada arquivo enviado vira parte do repositório (limite de 20 MB por arquivo no hub).
  Para vídeos e arquivos pesados, prefira colocar um link no projeto.
