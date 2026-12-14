# Como colaborar no GLHUB com o seu Claude

O hub é este repositório: cada projeto é uma pasta em `hub/projects/`. Qualquer pessoa do grupo pode pedir ao
**Claude Code** dela para criar ou atualizar projetos. As regras do hub (`CLAUDE.md`) e os comandos
(`/novo-projeto`, `/planejar-projeto`, `/evoluir-projeto`, `/relatorio-hub`) ficam no próprio repositório,
então todo Claude que abrir o GLHUB trabalha do mesmo jeito.

## 1. Acesso (o dono do repositório faz uma vez)

GitHub → repositório **GLHUB** → **Settings → Collaborators → Add people** → usuário do GitHub da pessoa.
A pessoa aceita o convite que chega por e-mail ou em github.com/notifications.

## 2. Usar o Claude Code

O chat comum do claude.ai não grava no repositório. Use o **Claude Code**, incluído nos planos pagos do Claude.

**Pelo navegador (mais simples)**
1. Entre em **claude.ai/code** e conecte sua conta do GitHub, se ainda não estiver conectada.
2. Escolha o repositório **GLHUB** e escreva o pedido, por exemplo:
   - `/novo-projeto "Atualização de meta-análise sobre câncer renal"`
   - `/planejar-projeto nome-do-projeto`
   - `quero comentar no projeto X: …`
3. Na primeira vez, o Claude pergunta seu nome e te cadastra como membro do hub.
4. No fim, o Claude envia as mudanças e abre um **pull request**. Abra o link e clique em **Merge pull request**.
   Em 1 a 2 minutos o site publicado mostra a mudança.

**No seu computador**
```bash
git clone https://github.com/gostodebanana306-ctrl/GLHUB.git
```
```bash
cd GLHUB && npm install && claude
```
Peça a mudança. No fim, peça para o Claude fazer commit e push na `main` (sem pull request).
Antes de começar a cada dia, rode `git pull`.

## 3. Sem Claude

Cada projeto no site tem o botão **"Editar no GitHub"**, que abre o arquivo do projeto no editor do próprio GitHub.

## Boas práticas

- Um pedido por vez ("cria o projeto X", "planeja as fases do X") deixa cada pull request fácil de revisar.
- Se duas pessoas mexerem no mesmo projeto ao mesmo tempo, o git junta as mudanças; o Claude resolve conflitos se aparecerem.
- O repositório é público: não coloque dados sensíveis (de pacientes, senhas, documentos privados).
