import { cache } from 'react'
import { Client } from '@notionhq/client'
import { NotionToMarkdown } from 'notion-to-md'
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints'
import type { Locale } from '@/i18n/config'

const MAX_RETRIES = 4

/**
 * Notion allows ~3 requests/s. A static build renders every post in both
 * locales in parallel, so wait out 429s (honouring Retry-After) instead of
 * failing the build.
 */
const fetchWithRetry: typeof fetch = async (input, init) => {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(input, init)
    if (response.status !== 429 || attempt >= MAX_RETRIES) return response

    const retryAfter = Number(response.headers.get('retry-after'))
    const seconds = retryAfter > 0 ? retryAfter : 2 ** attempt
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000))
  }
}

const notion = new Client({ auth: process.env.NOTION_TOKEN, fetch: fetchWithRetry })
const n2m = new NotionToMarkdown({ notionClient: notion })

const databaseId = process.env.NOTION_DATABASE_ID
const resourcesDatabaseId = process.env.NOTION_RESOURCES_DATABASE_ID
/** Without credentials (e.g. a fresh local checkout) Notion content is empty instead of failing the build. */
const hasNotion = Boolean(process.env.NOTION_TOKEN)

export type NotionPost = {
  slug: string
  title: string
  date: string
  summary: string
  category: string
  /** Language the post is written in, independent of the interface locale. */
  language: Locale
  content: string
}

function getProperty(page: PageObjectResponse, name: string) {
  const prop = page.properties[name]
  if (!prop) return ''

  switch (prop.type) {
    case 'title':
      return prop.title.map((t) => t.plain_text).join('')
    case 'rich_text':
      return prop.rich_text.map((t) => t.plain_text).join('')
    case 'date':
      return prop.date?.start || ''
    case 'select':
      return prop.select?.name || ''
    case 'checkbox':
      return prop.checkbox
    case 'number':
      return prop.number ?? 0
    case 'url':
      return prop.url || ''
    default:
      return ''
  }
}

/**
 * Reads the optional `Language` property (select or text). The existing posts
 * are Turkish and carry no value, so anything but an English value means `tr`.
 */
function parseLanguage(value: string): Locale {
  // `'İngilizce'.toLowerCase()` leaves a combining dot behind the `i`.
  const normalized = value.trim().toLowerCase().replace(/\u0307/g, '')
  return ['en', 'english', 'ingilizce'].includes(normalized) ? 'en' : 'tr'
}

function toPost(page: PageObjectResponse, slug: string, content = ''): NotionPost {
  return {
    slug,
    title: getProperty(page, 'Title') as string,
    date: getProperty(page, 'Date') as string,
    summary: getProperty(page, 'Summary') as string,
    category: getProperty(page, 'Category') as string,
    language: parseLanguage(getProperty(page, 'Language') as string),
    content,
  }
}

export async function getAllNotionPosts(): Promise<NotionPost[]> {
  if (!hasNotion || !databaseId) return []

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      property: 'Published',
      checkbox: { equals: true },
    },
    sorts: [{ property: 'Date', direction: 'descending' }],
  })

  const posts: NotionPost[] = []

  for (const page of response.results) {
    if (!('properties' in page)) continue
    const p = page as PageObjectResponse

    posts.push(toPost(p, (getProperty(p, 'Slug') as string) || p.id))
  }

  return posts
}

export async function getNotionPostsByCategory(
  category: string
): Promise<NotionPost[]> {
  if (!hasNotion || !databaseId) return []

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      and: [
        { property: 'Published', checkbox: { equals: true } },
        { property: 'Category', select: { equals: category } },
      ],
    },
    sorts: [{ property: 'Date', direction: 'descending' }],
  })

  const posts: NotionPost[] = []

  for (const page of response.results) {
    if (!('properties' in page)) continue
    const p = page as PageObjectResponse

    posts.push(toPost(p, (getProperty(p, 'Slug') as string) || p.id))
  }

  return posts
}

// --- Resources ---

export type NotionResource = {
  name: string
  description: string
  link: string
  category: string
  order: number
}

export async function getAllNotionResources(): Promise<NotionResource[]> {
  if (!hasNotion || !resourcesDatabaseId) return []

  const response = await notion.databases.query({
    database_id: resourcesDatabaseId,
    sorts: [
      { property: 'Category', direction: 'ascending' },
      { property: 'Order', direction: 'ascending' },
    ],
  })

  const resources: NotionResource[] = []

  for (const page of response.results) {
    if (!('properties' in page)) continue
    const p = page as PageObjectResponse

    resources.push({
      name: getProperty(p, 'Name') as string,
      description: getProperty(p, 'Description') as string,
      link: getProperty(p, 'URL') as string,
      category: getProperty(p, 'Category') as string,
      order: getProperty(p, 'Order') as number,
    })
  }

  return resources
}

/** Cached per request: generateMetadata and the page share one Notion fetch. */
export const getNotionPostBySlug = cache(async function getNotionPostBySlug(
  slug: string
): Promise<NotionPost | null> {
  if (!hasNotion || !databaseId) return null

  const response = await notion.databases.query({
    database_id: databaseId,
    filter: {
      and: [
        { property: 'Slug', rich_text: { equals: slug } },
        { property: 'Published', checkbox: { equals: true } },
      ],
    },
  })

  const page = response.results[0]
  if (!page || !('properties' in page)) return null

  const p = page as PageObjectResponse
  const mdBlocks = await n2m.pageToMarkdown(page.id)
  const mdString = n2m.toMarkdownString(mdBlocks)

  return toPost(p, slug, mdString.parent)
})
