import type { Metadata } from 'next'
import { connection } from 'next/server'
import { notFound } from 'next/navigation'
import { HomeCareer } from '@/components/career-home'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import { getActiveAgents, getAgentStats } from '@/lib/agent-metrics'
import { person } from '@/lib/career'
import { getProjects } from '@/lib/projects'
import { getAllPosts, isInvestmentCategory } from '@/lib/writing'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const title = `${person.name} · ${person.title}`
  const meta = pageMetadata(locale, '/', {
    title,
    description: getDictionary(locale).meta.description,
  })
  return { ...meta, title: { absolute: title }, openGraph: { ...meta.openGraph, title } }
}

export default async function Home({ params }: Props) {
  await connection()
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  let writingFailed = false
  let posts: Awaited<ReturnType<typeof getAllPosts>> = []
  const [stats, activeAgents] = await Promise.all([
    getAgentStats(),
    getActiveAgents(),
    getAllPosts().then(
      (rows) => {
        posts = rows
      },
      () => {
        writingFailed = true
      },
    ),
  ])
  const writing = posts.filter((post) => !isInvestmentCategory(post.category)).slice(0, 4)
  const investing = posts.filter((post) => isInvestmentCategory(post.category)).slice(0, 3)

  return (
    <HomeCareer
      locale={locale}
      stats={stats}
      activeAgents={activeAgents}
      projects={getProjects(locale)}
      writing={writing}
      investing={investing}
      writingFailed={writingFailed}
    />
  )
}
