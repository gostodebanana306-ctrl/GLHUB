import type { Metadata, Viewport } from 'next'
import { Inter, Instrument_Serif, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { HubProvider } from '@/components/HubProvider'
import { Shell } from '@/components/Shell'
import { listProjects, readHub } from '@/lib/store'
import { canEdit, currentMemberId, passcodeRequired } from '@/lib/session'
import { projectProgress } from '@/lib/derive'
import { baseUrl } from '@/lib/url'
import { STATIC } from '@/lib/mode'
import { connection } from 'next/server'


const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' })
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-face', display: 'swap' })

export async function generateMetadata(): Promise<Metadata> {
  const hub = await readHub()
  return {
    metadataBase: new URL(baseUrl()),
    title: { default: `${hub.name} — ${hub.tagline}`, template: `%s · ${hub.name}` },
    description: hub.tagline,
    openGraph: { siteName: hub.name, type: 'website', locale: 'pt_BR' },
  }
}

export const viewport: Viewport = {
  themeColor: '#07070c',
  width: 'device-width',
  initialScale: 1,
}

// Aplica o tema salvo antes da pintura, evitando o "piscar" de tema.
const themeScript = `try{var t=localStorage.getItem('glhub-theme');if(t)document.documentElement.dataset.theme=t}catch(e){}`

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // No servidor, tudo é renderizado a cada visita (os arquivos do hub mudam a qualquer momento).
  // No site estático, tudo é gerado uma vez no build.
  if (!STATIC) await connection()
  const [hub, projects, me, editable] = await Promise.all([readHub(), listProjects(), currentMemberId(), canEdit()])
  const summaries = projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    tagline: p.tagline,
    status: p.status,
    priority: p.priority,
    icon: p.icon,
    progress: projectProgress(p),
  }))
  return (
    <html lang="pt-BR" data-theme="dark" className={`${inter.variable} ${serif.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <div className="atmosphere" aria-hidden>
          <div className="grid" />
        </div>
        <HubProvider
          hubName={hub.name}
          members={hub.members}
          me={me}
          canEdit={editable}
          passcode={passcodeRequired()}
          projects={summaries}
        >
          <Shell>{children}</Shell>
        </HubProvider>
      </body>
    </html>
  )
}
