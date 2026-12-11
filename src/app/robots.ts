import type { MetadataRoute } from 'next'
import { hubUrl } from '@/lib/url'
import { connection } from 'next/server'
import { STATIC } from '@/lib/mode'

// Marcador exigido pela exportação estática. No servidor a rota continua dinâmica por causa do connection().
export const revalidate = 60

export default async function robots(): Promise<MetadataRoute.Robots> {
  // Servidor: sempre atual. Site estático (HUB_STATIC=1): gerado uma vez no build.
  if (!STATIC) await connection()
  // HUB_NOINDEX=1 esconde o hub dos buscadores (os links continuam funcionando para o grupo).
  if (process.env.HUB_NOINDEX === '1') return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ["/entrar", "/novo", "/api/"] }, sitemap: hubUrl('/sitemap.xml') }
}
