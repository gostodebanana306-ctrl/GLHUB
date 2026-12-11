// Ícone gerado do projeto, servido como SVG: /p/<slug>/icone
import { getProject } from '@/lib/store'
import { projectIconSvg } from '@/lib/icon'

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) return new Response('Não encontrado', { status: 404 })
  return new Response(projectIconSvg(slug, p.icon, { size: 256 }), {
    headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=300' },
  })
}
