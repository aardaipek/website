import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { pageMetadata } from '@/i18n/metadata'
import { photos, photoAlt } from '@/lib/photos'
import { PhotoGallery } from '@/components/photo-gallery'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale) || photos.length === 0) return {}
  const { title } = getDictionary(locale).photos
  // Not indexed by choice (2 Dec 2026): the page is for visitors, not search.
  return { ...pageMetadata(locale, '/photos', { title }), robots: { index: false, follow: true } }
}

export default async function PhotosPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale) || photos.length === 0) notFound()
  const t = getDictionary(locale).photos

  return (
    <>
      <h1 className="font-serif text-3xl mb-10">{t.title}</h1>
      <PhotoGallery
        photos={photos.map((photo) => ({
          src: photo.src,
          width: photo.width,
          height: photo.height,
          alt: photoAlt(photo, locale),
        }))}
      />
    </>
  )
}
