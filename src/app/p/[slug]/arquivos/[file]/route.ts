// Download dos anexos de um projeto: /p/<slug>/arquivos/<nome>
import fs from 'node:fs/promises'
import path from 'node:path'
import { filePath } from '@/lib/store'

const TYPES: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.json': 'application/json',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params
  try {
    const p = filePath(slug, decodeURIComponent(file))
    const data = await fs.readFile(p)
    const ext = path.extname(p).toLowerCase()
    const type = TYPES[ext] ?? 'application/octet-stream'
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Content-Disposition': `${type.startsWith('image/') || ext === '.pdf' ? 'inline' : 'attachment'}; filename="${path.basename(p)}"`,
        // SVG enviado por usuários não pode executar scripts.
        'Content-Security-Policy': "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return new Response('Arquivo não encontrado', { status: 404 })
  }
}
