// Modo de execução: servidor (edição completa) ou site estático do GitHub Pages (somente leitura).
export const STATIC = process.env.HUB_STATIC === '1'

const repo = () => process.env.HUB_GITHUB_REPO || ''
const branch = () => process.env.HUB_GITHUB_BRANCH || 'main'

/** Link para editar um arquivo do hub direto no GitHub (usado na versão publicada). */
export function githubEditUrl(file: string) {
  return repo() ? `https://github.com/${repo()}/edit/${branch()}/${file}` : ''
}

export function githubRepoUrl() {
  return repo() ? `https://github.com/${repo()}` : ''
}
