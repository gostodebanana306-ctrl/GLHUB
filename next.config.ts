import type { NextConfig } from 'next'

// HUB_STATIC=1 gera o hub como site estático (HTML) somente leitura, para o GitHub Pages.
// HUB_BASE_PATH é o subcaminho do site (ex.: /GLHUB em https://usuario.github.io/GLHUB/).
const isStatic = process.env.HUB_STATIC === '1'
const basePath = (process.env.HUB_BASE_PATH ?? '').replace(/\/$/, '')

const nextConfig: NextConfig = {
  devIndicators: false,
  env: {
    // Disponível também no navegador.
    HUB_STATIC: isStatic ? '1' : '',
    HUB_BASE_PATH: basePath,
    HUB_GITHUB_REPO: process.env.HUB_GITHUB_REPO ?? process.env.GITHUB_REPOSITORY ?? '',
    HUB_GITHUB_BRANCH: process.env.HUB_GIT_BRANCH ?? 'main',
  },
  ...(isStatic
    ? {
        output: 'export' as const,
        basePath: basePath || undefined,
        trailingSlash: true,
        images: { unoptimized: true },
        // Sem servidor não há Server Actions: os botões usam uma versão que só avisa.
        turbopack: { resolveAlias: { '@/app/actions': './src/app/actions.static.ts' } },
      }
    : {
        // Os arquivos em hub/ são lidos em tempo de execução (são o "banco de dados").
        outputFileTracingIncludes: { '/**': ['./hub/**/*'] },
        experimental: { serverActions: { bodySizeLimit: '25mb' } },
      }),
}

export default nextConfig
