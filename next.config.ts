import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  devIndicators: false,
  // Os arquivos em hub/ são lidos em tempo de execução (são o "banco de dados").
  outputFileTracingIncludes: { '/**': ['./hub/**/*'] },
  experimental: {
    serverActions: { bodySizeLimit: '25mb' },
  },
}

export default nextConfig
