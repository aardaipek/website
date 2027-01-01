import type { MetadataRoute } from 'next'
import { localeTags, localizePath, locales } from '@/i18n/config'
import { agentTool } from '@/lib/agent-tool'
import { caseSlugs } from '@/lib/cases'
import { kvittoTool } from '@/lib/kvitto-tool'
import { detailSlugs } from '@/lib/projects'

const siteUrl = 'https://ardaipek.net'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    '/', '/about', '/bookshelf', '/cv', '/investing', '/projects', '/resources', '/writing',
    ...detailSlugs.map((slug) => `/projects/${slug}`),
    agentTool.path,
    kvittoTool.path,
    ...caseSlugs.map((slug) => `/cases/${slug}`),
  ]

  return paths.flatMap((path) => {
    const languages = Object.fromEntries(
      locales.map((locale) => [localeTags[locale], `${siteUrl}${localizePath(locale, path)}`]),
    )
    return locales.map((locale) => ({
      url: `${siteUrl}${localizePath(locale, path)}`,
      alternates: {
        languages: { ...languages, 'x-default': `${siteUrl}${path}` },
      },
    }))
  })
}
