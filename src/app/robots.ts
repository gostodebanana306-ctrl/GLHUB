import type { MetadataRoute } from 'next'
import { hubUrl } from '@/lib/url'

export default function robots(): MetadataRoute.Robots {
  // HUB_NOINDEX=1 esconde o hub dos buscadores (os links continuam funcionando para o grupo).
  if (process.env.HUB_NOINDEX === '1') return { rules: { userAgent: '*', disallow: '/' } }
  return { rules: { userAgent: '*', allow: '/', disallow: ["/entrar", "/novo", "/api/"] }, sitemap: hubUrl('/sitemap.xml') }
}
