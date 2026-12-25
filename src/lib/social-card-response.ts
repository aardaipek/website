import { renderSocialCard } from './social-card'

/**
 * Reads the writing list (cached for 60 seconds upstream). Throws when the source is unavailable.
 * Both the list and its entries are read-only; the route passes `getAllPosts`.
 */
export type PostListLoader = () => Promise<ReadonlyArray<{ slug: string; title: string }>>

const NO_STORE = { 'cache-control': 'no-store' }

/**
 * Share image for one writing post, looked up in the same cached list the writing pages use.
 * Unknown slugs are 404 and a failed or empty list is 503; neither is cached, so a Notion hiccup
 * or a missing configuration never leaves a missing image in the CDN.
 * An empty list is not "no post": with no source readable it is treated as unavailable.
 */
export async function postCardResponse(slug: string, loadPosts: PostListLoader): Promise<Response> {
  let posts: ReadonlyArray<{ slug: string; title: string }>
  try {
    posts = await loadPosts()
  } catch {
    return new Response('Temporarily unavailable', { status: 503, headers: NO_STORE })
  }
  if (posts.length === 0) return new Response('Temporarily unavailable', { status: 503, headers: NO_STORE })

  const post = posts.find((entry) => entry.slug === slug)
  if (!post?.title) return new Response('Not found', { status: 404, headers: NO_STORE })

  const response = renderSocialCard(post.title)
  response.headers.set('cache-control', 'public, s-maxage=3600, stale-while-revalidate=86400')
  return response
}
