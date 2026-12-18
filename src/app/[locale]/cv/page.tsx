import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CvDocument } from '@/components/career-home'
import { isLocale } from '@/i18n/config'
import { pageMetadata } from '@/i18n/metadata'
import { person } from '@/lib/career'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return pageMetadata(locale, '/cv', {
    title: 'CV',
    description:
      locale === 'tr'
        ? `${person.name} — ${person.title}. Hiroo Studio, Prisync, Martı, PrimeApps ve De Marke Labs deneyimi.`
        : `${person.name} — ${person.title}. Experience across Hiroo Studio, Prisync, Martı, PrimeApps and De Marke Labs.`,
  })
}

export default async function CvPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return <CvDocument locale={locale} />
}
