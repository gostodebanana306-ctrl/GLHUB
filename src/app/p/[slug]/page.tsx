import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getMemory, getProject, getStrategy, listDocs, listFiles, readActivity } from '@/lib/store'
import { projectProgress } from '@/lib/derive'
import { STATUS_META } from '@/lib/util'
import { ProjectView } from '@/components/project/ProjectView'
import { hubUrl } from '@/lib/url'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ aba?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) return { title: 'Projeto não encontrado' }
  const description = `${p.tagline || p.title} — ${STATUS_META[p.status].label}, ${projectProgress(p)}% concluído.`
  return {
    title: p.title,
    description,
    alternates: { canonical: `/p/${slug}` },
    icons: { icon: [{ url: `/p/${slug}/icone`, type: 'image/svg+xml' }] },
    openGraph: { title: p.title, description, url: `/p/${slug}`, type: 'article' },
    twitter: { card: 'summary_large_image', title: p.title, description },
  }
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const { slug } = await params
  const p = await getProject(slug)
  if (!p) notFound()
  const [docs, files, memory, activity, strategy, sp] = await Promise.all([
    listDocs(slug),
    listFiles(slug),
    getMemory(slug),
    readActivity(slug),
    getStrategy(),
    searchParams,
  ])
  return (
    <ProjectView
      project={p}
      docs={docs}
      files={files}
      memory={memory}
      activity={activity}
      pillars={strategy.pillars}
      url={hubUrl(`/p/${slug}`)}
      initialTab={sp.aba}
    />
  )
}
