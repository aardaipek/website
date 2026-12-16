import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import fs from 'node:fs'
import path from 'node:path'
import { Client } from '@notionhq/client'
import { NotionToMarkdown } from 'notion-to-md'
import type { PageObjectResponse } from '@notionhq/client/build/src/api-endpoints'
import type { Locale } from '@/i18n/config'
import type { SafeBlock } from './public-writing-parse'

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

type InteriorFixture = {
  posts?: NotionPost[]
  resources?: NotionResource[]
  /** Test hook. Production leaves HIROO_INTERIOR_FIXTURE unset. */
  fail?: 'all' | 'posts' | 'resources' | 'post'
}

const INTERIOR_FIXTURE_FILES = [
  path.resolve(process.cwd(), 'e2e/fixtures/interior.json'),
  path.resolve(process.cwd(), 'e2e/fixtures/interior-error.json'),
]

let fixtureCache: InteriorFixture | null | undefined
let fixtureCachePath = ''

/**
 * Delay and fixture data exist only for the local interior suite.
 * A shared `.next` cache must never store them, so this mode skips `unstable_cache`.
 */
function interiorTestAllowed() {
  return (
    process.env.HIROO_INTERIOR_TEST === '1' &&
    !process.env.VERCEL &&
    !process.env.NOTION_TOKEN &&
    !process.env.NOTION_DATABASE_ID &&
    !process.env.NOTION_RESOURCES_DATABASE_ID
  )
}

/** Isolated test data. Only the two suite files, and only in the gated test mode. */
function readFixture(): InteriorFixture | null {
  if (!interiorTestAllowed()) return null
  const file = process.env.HIROO_INTERIOR_FIXTURE
  if (!file) return null
  const resolved = path.resolve(file)
  if (!INTERIOR_FIXTURE_FILES.includes(resolved)) return null
  if (fixtureCache !== undefined && fixtureCachePath === resolved) return fixtureCache
  fixtureCachePath = resolved
  fixtureCache = JSON.parse(fs.readFileSync(resolved, 'utf8')) as InteriorFixture
  return fixtureCache
}

async function pauseForTest() {
  if (!interiorTestAllowed()) return
  const ms = Number(process.env.HIROO_INTERIOR_DELAY_MS || 0)
  if (Number.isFinite(ms) && ms > 0) {
    await new Promise((resolve) => setTimeout(resolve, ms))
  }
}

function cached<T>(key: string[], load: () => Promise<T>): Promise<T> {
  if (interiorTestAllowed()) return load()
  return unstable_cache(load, key, { revalidate: 60 })()
}

function fixtureOrThrow(kind: NonNullable<InteriorFixture['fail']>): InteriorFixture | null {
  const fixture = readFixture()
  if (!fixture) return null
  if (fixture.fail === 'all' || fixture.fail === kind) {
    throw new Error('interior fixture failed')
  }
  return fixture
}

export type NotionPost = {
  slug: string
  title: string
  date: string
  summary: string
  category: string
  /** Language the post is written in, independent of the interface locale. */
  language: Locale
  content: string
  /** `safe` is structured plain text, links and tables. Omitted posts are Notion markdown. */
  body?: 'mdx' | 'safe'
  /** Structured safe blocks parsed from public HTML fallback (never executed as raw HTML/MDX). */
  blocks?: SafeBlock[]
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

export function getAllNotionPosts(): Promise<NotionPost[]> {
  return cached(['notion-all-posts'], loadAllNotionPosts)
}

async function loadAllNotionPosts(): Promise<NotionPost[]> {
  await pauseForTest()
  const fixture = fixtureOrThrow('posts')
  if (fixture) return fixture.posts ?? []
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

export function getNotionPostsByCategory(category: string): Promise<NotionPost[]> {
  return cached(['notion-posts-category', category], () => loadNotionPostsByCategory(category))
}

async function loadNotionPostsByCategory(category: string): Promise<NotionPost[]> {
  await pauseForTest()
  const fixture = fixtureOrThrow('posts')
  if (fixture) {
    return (fixture.posts ?? [])
      .filter((post) => post.category === category)
      .sort((a, b) => b.date.localeCompare(a.date))
  }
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

export function getAllNotionResources(): Promise<NotionResource[]> {
  return cached(['notion-resources'], loadAllNotionResources)
}

async function loadAllNotionResources(): Promise<NotionResource[]> {
  await pauseForTest()
  const fixture = fixtureOrThrow('resources')
  if (fixture) return fixture.resources ?? []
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
  await pauseForTest()
  const fixture = fixtureOrThrow('post')
  if (fixture) return fixture.posts?.find((post) => post.slug === slug) ?? null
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
