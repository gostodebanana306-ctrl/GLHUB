import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getDoc, getProject, listDocs, listProjectSlugs } from '@/lib/store'
import { DocView } from '@/components/DocView'
import { hubUrl } from '@/lib/url'
import { iconDataUri } from '@/lib/icon'
import { STATIC } from '@/lib/mode'

type Props = { params: Promise<{ slug: string; doc: string }> }

export async function generateStaticParams() {
  const out: { slug: string; doc: string }[] = []
  for (const slug of await listProjectSlugs()) for (const d of await listDocs(slug)) out.push({ slug, doc: d.slug })
  return out
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, doc } = await params
  const [p, d] = await Promise.all([getProject(slug), getDoc(slug, doc)])
  if (!p || !d) return { title: 'Documento não encontrado' }
  return {
    title: `${d.title} — ${p.title}`,
    description: d.content.replace(/[#*_`>|\-[\]]/g, '').trim().slice(0, 160),
    alternates: { canonical: `/p/${slug}/docs/${doc}` },
    icons: { icon: [{ url: STATIC ? iconDataUri(slug, p.icon) : `/p/${slug}/icone`, type: 'image/svg+xml' }] },
  }
}

export default async function DocPage({ params }: Props) {
  const { slug, doc } = await params
  const [p, d, docs] = await Promise.all([getProject(slug), getDoc(slug, doc), listDocs(slug).catch(() => [])])
  if (!p || !d) notFound()
  return (
    <DocView
      project={{ slug: p.slug, title: p.title, icon: p.icon }}
      doc={d}
      siblings={docs.filter((x) => x.slug !== doc)}
      url={hubUrl(`/p/${slug}/docs/${doc}`)}
    />
  )
}
