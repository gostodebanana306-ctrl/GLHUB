// Gerador de ícones determinístico: o mesmo projeto gera sempre o mesmo ícone.
// Funciona no servidor (rota /p/<slug>/icone, favicon, Open Graph) e no cliente.
import type { IconSpec } from './types'
import { hashString } from './util'

export const GLYPHS = [
  'orbita',
  'ondas',
  'prisma',
  'constelacao',
  'petalas',
  'aneis',
  'estrela',
  'cubo',
  'raios',
  'montanha',
  'espiral',
  'mosaico',
] as const
export type Glyph = (typeof GLYPHS)[number]

export const GLYPH_LABELS: Record<Glyph, string> = {
  orbita: 'Órbita',
  ondas: 'Ondas',
  prisma: 'Prisma',
  constelacao: 'Constelação',
  petalas: 'Pétalas',
  aneis: 'Anéis',
  estrela: 'Estrela',
  cubo: 'Cubo',
  raios: 'Raios',
  montanha: 'Montanha',
  espiral: 'Espiral',
  mosaico: 'Mosaico',
}

function rng(seed: number) {
  let a = seed || 1
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const f = (n: number) => Math.round(n * 100) / 100

export interface ResolvedIcon {
  hue: number
  glyph: Glyph
  emoji?: string
  seed: number
}

export function resolveIcon(slug: string, spec: IconSpec = {}): ResolvedIcon {
  const seed = hashString(spec.seed || slug)
  const r = rng(seed)
  const hue = spec.hue ?? Math.floor(r() * 360)
  r()
  const glyph = (GLYPHS as readonly string[]).includes(spec.glyph ?? '')
    ? (spec.glyph as Glyph)
    : GLYPHS[Math.floor(r() * GLYPHS.length)]
  return { hue, glyph, emoji: spec.emoji, seed }
}

export function iconColors(hue: number) {
  return {
    a: `hsl(${hue} 85% 62%)`,
    b: `hsl(${(hue + 48) % 360} 80% 46%)`,
    c: `hsl(${(hue + 320) % 360} 95% 72%)`,
    deep: `hsl(${(hue + 30) % 360} 70% 22%)`,
    accent: `hsl(${hue} 90% 68%)`,
  }
}

function glyphMarkup(glyph: Glyph, r: () => number, id: string): string {
  const W = 'rgba(255,255,255,'
  switch (glyph) {
    case 'orbita': {
      const tilt = f(-30 + r() * 60)
      return `<g transform="rotate(${tilt} 50 50)">
        <ellipse cx="50" cy="50" rx="34" ry="13" fill="none" stroke="${W}.55)" stroke-width="2"/>
        <ellipse cx="50" cy="50" rx="13" ry="34" fill="none" stroke="${W}.28)" stroke-width="1.6"/>
      </g>
      <circle cx="50" cy="50" r="11" fill="${W}.95)"/>
      <circle cx="${f(50 + 34 * Math.cos(r() * 6.28))}" cy="${f(50 + 13 * Math.sin(r() * 6.28))}" r="4" fill="#fff"/>`
    }
    case 'ondas': {
      const amp = 5 + r() * 5
      const lines = [0, 1, 2, 3].map((i) => {
        const y = 32 + i * 12
        return `<path d="M14 ${y} C 30 ${f(y - amp)}, 38 ${f(y + amp)}, 50 ${y} S 74 ${f(y - amp)}, 86 ${y}" fill="none" stroke="${W}${f(0.95 - i * 0.2)})" stroke-width="${f(4 - i * 0.6)}" stroke-linecap="round"/>`
      })
      return lines.join('')
    }
    case 'prisma': {
      const rot = Math.floor(r() * 4) * 90
      return `<g transform="rotate(${rot} 50 50)">
        <path d="M50 18 L80 70 L20 70 Z" fill="${W}.18)" stroke="${W}.9)" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M50 18 L50 70" stroke="${W}.5)" stroke-width="1.6"/>
        <path d="M50 18 L80 70 L50 70 Z" fill="${W}.35)"/>
      </g>`
    }
    case 'constelacao': {
      const pts = Array.from({ length: 6 }, () => [f(18 + r() * 64), f(18 + r() * 64)] as const)
      const path = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ')
      return `<path d="${path}" fill="none" stroke="${W}.5)" stroke-width="1.4" stroke-linejoin="round"/>
        ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i % 3 === 0 ? 4.2 : 2.6}" fill="${W}${i % 3 === 0 ? 1 : 0.8})"/>`).join('')}`
    }
    case 'petalas': {
      const n = 5 + Math.floor(r() * 4)
      return (
        Array.from({ length: n }, (_, i) => {
          const a = (360 / n) * i
          return `<ellipse cx="50" cy="31" rx="8" ry="18" fill="${W}.32)" stroke="${W}.7)" stroke-width="1" transform="rotate(${f(a)} 50 50)"/>`
        }).join('') + `<circle cx="50" cy="50" r="7" fill="#fff"/>`
      )
    }
    case 'aneis': {
      const start = r() * 360
      return [30, 22, 14]
        .map((rad, i) => {
          const a0 = ((start + i * 70) * Math.PI) / 180
          const a1 = a0 + Math.PI * (1.1 + r() * 0.6)
          const x0 = f(50 + rad * Math.cos(a0))
          const y0 = f(50 + rad * Math.sin(a0))
          const x1 = f(50 + rad * Math.cos(a1))
          const y1 = f(50 + rad * Math.sin(a1))
          return `<circle cx="50" cy="50" r="${rad}" fill="none" stroke="${W}.16)" stroke-width="5"/>
            <path d="M${x0} ${y0} A ${rad} ${rad} 0 1 1 ${x1} ${y1}" fill="none" stroke="${W}${f(0.95 - i * 0.15)})" stroke-width="5" stroke-linecap="round"/>`
        })
        .join('')
    }
    case 'estrela': {
      const s = 30
      const star = `M50 ${50 - s} C 53 40, 60 47, ${50 + s} 50 C 60 53, 53 60, 50 ${50 + s} C 47 60, 40 53, ${50 - s} 50 C 40 47, 47 40, 50 ${50 - s} Z`
      return `<path d="${star}" fill="#fff"/>
        <path d="M74 22 C 75 26, 76 27, 80 28 C 76 29, 75 30, 74 34 C 73 30, 72 29, 68 28 C 72 27, 73 26, 74 22 Z" fill="${W}.75)"/>
        <circle cx="26" cy="74" r="3" fill="${W}.6)"/>`
    }
    case 'cubo':
      return `<path d="M50 18 L78 34 L78 66 L50 82 L22 66 L22 34 Z" fill="${W}.12)" stroke="${W}.9)" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M50 18 L78 34 L50 50 L22 34 Z" fill="${W}.55)"/>
        <path d="M50 50 L78 34 L78 66 L50 82 Z" fill="${W}.22)"/>
        <path d="M50 50 L50 82" stroke="${W}.9)" stroke-width="2"/>`
    case 'raios': {
      const n = 12
      return (
        Array.from({ length: n }, (_, i) => {
          const a = ((360 / n) * i * Math.PI) / 180
          const r0 = 16
          const r1 = i % 2 ? 28 : 36
          return `<line x1="${f(50 + r0 * Math.cos(a))}" y1="${f(50 + r0 * Math.sin(a))}" x2="${f(50 + r1 * Math.cos(a))}" y2="${f(50 + r1 * Math.sin(a))}" stroke="${W}${i % 2 ? 0.55 : 0.95})" stroke-width="3.2" stroke-linecap="round"/>`
        }).join('') + `<circle cx="50" cy="50" r="10" fill="#fff"/>`
      )
    }
    case 'montanha': {
      const p = f(40 + r() * 20)
      return `<circle cx="${f(62 + r() * 10)}" cy="30" r="8" fill="${W}.9)"/>
        <path d="M12 80 L${p} 34 L${f(p + 14)} 52 L68 40 L88 80 Z" fill="${W}.35)"/>
        <path d="M12 80 L${p} 34 L${f(p + 22)} 80 Z" fill="${W}.85)"/>
        <path d="M${f(p - 6)} 44 L${p} 34 L${f(p + 6)} 44 L${f(p + 2)} 42 L${f(p - 2)} 46 Z" fill="${W}.4)"/>`
    }
    case 'espiral': {
      const pts: string[] = []
      const dir = r() > 0.5 ? 1 : -1
      for (let i = 0; i <= 90; i++) {
        const t = i / 90
        const a = dir * t * Math.PI * 5
        const rad = 3 + t * 32
        pts.push(`${i ? 'L' : 'M'}${f(50 + rad * Math.cos(a))} ${f(50 + rad * Math.sin(a))}`)
      }
      return `<path d="${pts.join(' ')}" fill="none" stroke="url(#${id}-ln)" stroke-width="3.4" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="4" fill="#fff"/>`
    }
    case 'mosaico': {
      const cells: string[] = []
      for (let y = 0; y < 3; y++)
        for (let x = 0; x < 3; x++) {
          const o = r()
          const shape = Math.floor(r() * 3)
          const cx = 26 + x * 24
          const cy = 26 + y * 24
          if (shape === 0) cells.push(`<rect x="${cx - 9}" y="${cy - 9}" width="18" height="18" rx="5" fill="${W}${f(0.25 + o * 0.7)})"/>`)
          else if (shape === 1) cells.push(`<circle cx="${cx}" cy="${cy}" r="9" fill="${W}${f(0.25 + o * 0.7)})"/>`)
          else cells.push(`<path d="M${cx - 9} ${cy + 9} A 18 18 0 0 1 ${cx + 9} ${cy - 9} L ${cx + 9} ${cy + 9} Z" fill="${W}${f(0.25 + o * 0.7)})"/>`)
        }
      return cells.join('')
    }
  }
}

/** Retorna o SVG completo do ícone (string), pronto para inline ou para servir como image/svg+xml. */
export function projectIconSvg(slug: string, spec: IconSpec = {}, opts: { size?: number; rounded?: boolean } = {}): string {
  const { hue, glyph, emoji, seed } = resolveIcon(slug, spec)
  const r = rng(seed ^ 0x9e3779b9)
  const id = `gi${seed.toString(36)}${hue}${glyph.slice(0, 2)}${emoji ? 'e' : ''}`
  const c = iconColors(hue)
  const size = opts.size ?? 100
  const rx = opts.rounded === false ? 0 : 26
  const gx = f(15 + r() * 70)
  const gy = f(10 + r() * 40)
  const angle = Math.floor(r() * 360)

  const content = emoji
    ? `<circle cx="50" cy="50" r="27" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
       <text x="50" y="52" text-anchor="middle" dominant-baseline="middle" font-size="34" font-family="Apple Color Emoji,Segoe UI Emoji,Noto Color Emoji,sans-serif">${escapeXml(emoji)}</text>`
    : glyphMarkup(glyph, r, id)

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" role="img">
  <defs>
    <linearGradient id="${id}-bg" gradientTransform="rotate(${angle} .5 .5)">
      <stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="${gx}%" cy="${gy}%" r="70%">
      <stop offset="0" stop-color="${c.c}" stop-opacity=".9"/><stop offset="1" stop-color="${c.c}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-shade" cx="50%" cy="110%" r="80%">
      <stop offset="0" stop-color="${c.deep}" stop-opacity=".75"/><stop offset="1" stop-color="${c.deep}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-gloss" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${id}-ln" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <clipPath id="${id}-clip"><rect width="100" height="100" rx="${rx}"/></clipPath>
  </defs>
  <g clip-path="url(#${id}-clip)">
    <rect width="100" height="100" fill="url(#${id}-bg)"/>
    <rect width="100" height="100" fill="url(#${id}-glow)"/>
    <rect width="100" height="100" fill="url(#${id}-shade)"/>
    <g>${content}</g>
    <rect width="100" height="100" fill="url(#${id}-gloss)"/>
    <rect x=".5" y=".5" width="99" height="99" rx="${Math.max(0, rx - 0.5)}" fill="none" stroke="rgba(255,255,255,.28)"/>
  </g>
</svg>`
}

function escapeXml(s: string) {
  return s.replace(/[<>&"']/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[ch]!)
}

export function iconDataUri(slug: string, spec: IconSpec = {}) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(projectIconSvg(slug, spec))}`
}
