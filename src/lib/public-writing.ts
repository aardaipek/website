import 'server-only'
import { unstable_cache } from 'next/cache'
import type { NotionPost } from './notion'
import {
  extractCategory,
  extractProse,
  htmlToSafeBlocks,
  htmlToSafeText,
  parseRss,
  publicWritingArticleUrl,
  publicWritingEnabled,
  PUBLIC_WRITING_HOSTS,
} from './public-writing-parse'

const RSS_URL = 'https://www.ardaipek.net/rss.xml'
const MAX_BYTES = 1_500_000

async function fetchPublic(url: string, hops = 0): Promise<string> {
  const parsed = new URL(url)
  if (parsed.protocol !== 'https:' || !PUBLIC_WRITING_HOSTS.has(parsed.hostname)) {
    throw new Error('public writing host refused')
  }
  const response = await fetch(parsed, {
    redirect: 'manual',
    signal: AbortSignal.timeout(8000),
    headers: { accept: 'text/html, application/rss+xml, application/xml, text/xml' },
  })
  if (response.status >= 300 && response.status < 400) {
    if (hops >= 2) throw new Error('public writing redirect')
    const location = response.headers.get('location')
    if (!location) throw new Error('public writing redirect')
    return fetchPublic(new URL(location, parsed).toString(), hops + 1)
  }
  if (!response.ok) throw new Error('public writing status')
  const text = await response.text()
  if (text.length > MAX_BYTES) throw new Error('public writing size')
  return text
}

async function loadPublicPosts(): Promise<NotionPost[]> {
  const items = parseRss(await fetchPublic(RSS_URL))
  const posts: NotionPost[] = []
  for (const item of items) {
    const page = await fetchPublic(publicWritingArticleUrl(item))
    const prose = extractProse(page)
    posts.push({
      slug: item.slug,
      title: item.title,
      date: item.date,
      summary: item.summary,
      category: extractCategory(page),
      language: item.language,
      content: prose ? htmlToSafeText(prose) : '',
      blocks: prose ? htmlToSafeBlocks(prose) : [],
      body: 'safe',
    })
  }
  return posts
}

const readPublicPosts = unstable_cache(loadPublicPosts, ['public-writing-v2'], { revalidate: 60 })

export async function getPublicPosts(): Promise<NotionPost[]> {
  if (!publicWritingEnabled()) return []
  return readPublicPosts()
}
