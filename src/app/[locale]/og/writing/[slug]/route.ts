import { isLocale } from '@/i18n/config'
import { postCardResponse } from '@/lib/social-card-response'
import { getPostBySlug } from '@/lib/writing'

/** Posts come from Notion, so the image is rendered per request rather than at build time. */
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function GET(_request: Request, { params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) return new Response('Not found', { status: 404, headers: { 'cache-control': 'no-store' } })
  return postCardResponse(slug, getPostBySlug)
}
