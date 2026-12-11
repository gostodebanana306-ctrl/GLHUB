// Imagem de compartilhamento gerada para cada projeto (WhatsApp, Slack, redes sociais…).
import { ImageResponse } from 'next/og'
import { connection } from 'next/server'
import { STATIC } from '@/lib/mode'
import { getProject, listProjectSlugs, readHub } from '@/lib/store'
import { projectProgress } from '@/lib/derive'
import { iconColors, iconDataUri, resolveIcon } from '@/lib/icon'
import { STATUS_META } from '@/lib/util'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Projeto no GLHUB'

export async function generateStaticParams() {
  return (await listProjectSlugs()).map((slug) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  if (!STATIC) await connection() // no servidor, a imagem acompanha o progresso atual
  const { slug } = await params
  const [p, hub] = await Promise.all([getProject(slug), readHub()])
  const title = p?.title ?? 'Projeto'
  const hue = resolveIcon(slug, p?.icon).hue
  const c = iconColors(hue)
  const progress = p ? projectProgress(p) : 0
  const status = p ? STATUS_META[p.status] : STATUS_META.ideia
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#07070c',
          color: '#eeeef4',
          padding: 72,
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background: `radial-gradient(circle at 18% 30%, hsla(${hue}, 85%, 62%, 0.38) 0%, transparent 55%), radial-gradient(circle at 92% 0%, hsla(${(hue + 320) % 360}, 95%, 72%, 0.2) 0%, transparent 45%)`,
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 44 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={iconDataUri(slug, p?.icon)} width={220} height={220} alt="" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 760 }}>
              <div style={{ display: 'flex', fontSize: 26, color: status.color, alignItems: 'center', gap: 12 }}>
                <div style={{ width: 14, height: 14, borderRadius: 99, background: status.color, display: 'flex' }} />
                {status.label}
              </div>
              <div style={{ fontSize: title.length > 24 ? 64 : 84, fontWeight: 700, letterSpacing: -2, lineHeight: 1 }}>{title}</div>
              <div style={{ fontSize: 30, color: '#a9a9bc', lineHeight: 1.3 }}>{p?.tagline ?? ''}</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ display: 'flex', flex: 1, height: 14, borderRadius: 99, background: 'rgba(255,255,255,.08)' }}>
              <div style={{ width: `${Math.max(progress, 2)}%`, height: 14, borderRadius: 99, background: `linear-gradient(90deg, ${c.a}, ${c.c})`, display: 'flex' }} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{`${progress}%`}</div>
            <div style={{ fontSize: 26, color: '#7d7d92' }}>{hub.name}</div>
          </div>
        </div>
      </div>
    ),
    size,
  )
}
