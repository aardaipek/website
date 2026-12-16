import {
  getAllNotionPosts,
  getNotionPostBySlug,
  type NotionPost,
} from './notion'
import { getPublicPosts } from './public-writing'
import { isInvestmentCategory, publicWritingEnabled } from './public-writing-parse'
import type { Locale } from '@/i18n/config'

export type Post = NotionPost

/** Shown only when a post is not written in the interface language. */
const foreignLanguageLabels: Record<Locale, Partial<Record<Locale, string>>> = {
  en: { tr: 'Turkish' },
  tr: { en: 'İngilizce' },
}

export function getLanguageLabel(post: Pick<Post, 'language'>, locale: Locale) {
  return foreignLanguageLabels[locale][post.language]
}

/** Notion stores categories in English; unknown ones are shown as stored. */
const categoryLabels: Record<Locale, Record<string, string>> = {
  en: {},
  tr: {
    investment: 'yatırım',
    personal: 'kişisel',
    engineering: 'mühendislik',
  },
}

export function getCategoryLabel(category: string, locale: Locale) {
  return categoryLabels[locale][category] ?? category
}

export { isInvestmentCategory }

async function posts(): Promise<Post[]> {
  if (publicWritingEnabled()) return getPublicPosts()
  return getAllNotionPosts()
}

export async function getAllPosts(): Promise<Post[]> {
  return posts()
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  const all = await posts()
  const investment = isInvestmentCategory(category)
  return all
    .filter((post) => (investment ? isInvestmentCategory(post.category) : post.category === category))
    .sort((a, b) => b.date.localeCompare(a.date))
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  if (publicWritingEnabled()) {
    const all = await getPublicPosts()
    return all.find((post) => post.slug === slug) ?? null
  }
  return getNotionPostBySlug(slug)
}
