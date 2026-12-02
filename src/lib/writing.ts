import {
  getAllNotionPosts,
  getNotionPostBySlug,
  getNotionPostsByCategory,
  type NotionPost,
} from './notion'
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

export async function getAllPosts(): Promise<Post[]> {
  return getAllNotionPosts()
}

export async function getPostsByCategory(category: string): Promise<Post[]> {
  return getNotionPostsByCategory(category)
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  return getNotionPostBySlug(slug)
}
