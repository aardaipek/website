import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HomeCareer } from '@/components/career-home'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import { getActivity, getAgentStats } from '@/lib/agent-metrics'
import { getProjects } from '@/lib/projects'
import { getAllPosts } from '@/lib/writing'

export const revalidate = 60

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const title = 'Arda İpek · Backend & Applied AI Engineer'
  const meta = pageMetadata(locale, '/', {
    title,
    description: getDictionary(locale).meta.description,
  })
  return { ...meta, title: { absolute: title }, openGraph: { ...meta.openGraph, title } }
}

export default async function Home({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  const [postsResult, stats, activity] = await Promise.all([
    getAllPosts().then(
      (posts) => posts.slice(0, 3),
      () => [],
    ),
    getAgentStats(),
    getActivity(),
  ])

  return (
    <HomeCareer
      locale={locale}
      stats={stats}
      activity={activity}
      projects={getProjects(locale)}
      posts={postsResult}
    />
  )
}
