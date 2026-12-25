import { renderSocialCard } from './social-card'

/** Loads a post's title by slug. Returns null when no such post exists; throws when the source is unavailable. */
export type PostTitleLoader = (slug: string) => Promise<{ title: string } | null>

const NO_STORE = { 'cache-control': 'no-store' }

/**
 * Share image for one writing post. Posts are read at request time, so a post published after the last
 * build still gets its image. A failed lookup is 503 and an unknown slug is 404; neither may be cached,
 * or a Notion hiccup would stay in the CDN as a missing image.
 */
export async function postCardResponse(slug: string, load: PostTitleLoader): Promise<Response> {
  let post: { title: string } | null
  try {
    post = await load(slug)
  } catch {
    return new Response('Temporarily unavailable', { status: 503, headers: NO_STORE })
  }
  if (!post?.title) return new Response('Not found', { status: 404, headers: NO_STORE })

  const response = renderSocialCard(post.title)
  response.headers.set('cache-control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  return response
}
