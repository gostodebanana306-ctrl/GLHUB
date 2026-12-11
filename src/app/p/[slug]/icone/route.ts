// Ícone gerado do projeto, servido como SVG: /p/<slug>/icone
import { getProject, listProjectSlugs } from '@/lib/store'
import { projectIconSvg } from '@/lib/icon'
import { connection } from 'next/server'
import { STATIC } from '@/lib/mode'

// Marcador exigido pela exportação estática. No servidor a rota continua dinâmica por causa do connection().
export const revalidate = 60

export async function generateStaticParams() {
  return (await listProjectSlugs()).map((slug) => ({ slug }))
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  // Servidor: sempre atual. Site estático (HUB_STATIC=1): gerado uma vez no build.
  if (!STATIC) await connection()
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) return new Response('Não encontrado', { status: 404 })
  return new Response(projectIconSvg(slug, p.icon, { size: 256 }), {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=300' },
  })
}
