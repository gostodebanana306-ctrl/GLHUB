import type { MetadataRoute } from 'next'
import { listDocs, listProjects } from '@/lib/store'
import { hubUrl } from '@/lib/url'
import { connection } from 'next/server'
import { STATIC } from '@/lib/mode'

// Marcador exigido pela exportação estática. No servidor a rota continua dinâmica por causa do connection().
export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Servidor: sempre atual. Site estático (HUB_STATIC=1): gerado uma vez no build.
  if (!STATIC) await connection()
  const projects = await listProjects()
  const pages = ['/', '/projetos', '/prioridades', '/roadmap', '/estrategia', '/equipe', '/guia'].map((p) => ({
    url: hubUrl(p),
    changeFrequency: 'daily' as const,
    priority: p === '/' ? 1 : 0.6,
  }))
  const entries: MetadataRoute.Sitemap = [...pages]
  for (const p of projects) {
    entries.push({ url: hubUrl(`/p/${p.slug}`), lastModified: p.updated, changeFrequency: 'daily', priority: 0.9 })
    for (const d of await listDocs(p.slug)) entries.push({ url: hubUrl(`/p/${p.slug}/docs/${d.slug}`), lastModified: d.updated, priority: 0.7 })
  }
  return entries
}
