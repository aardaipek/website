import { isLocale } from '@/i18n/config'
import { postCardResponse } from '@/lib/social-card-response'
import { getAllPosts } from '@/lib/writing'

/** Posts are read at request time (through the 60-second cached writing list), so new posts get an image without a rebuild. */
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function GET(_request: Request, { params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
  return postCardResponse(slug, getAllPosts)
}
