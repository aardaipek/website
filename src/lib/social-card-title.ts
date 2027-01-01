import type { Locale } from '../i18n/config'
import { getDictionary } from '../i18n/dictionaries'
import { agentTool } from './agent-tool'
import { kvittoTool } from './kvitto-tool'
import { getCase } from './cases'
import { person } from './career'
import { photos } from './photos'
import { getProject } from './projects'

/**
 * Title of a page's card, using the same source as that page's `<title>`.
 * Writing posts come from Notion, so the route looks those up itself and passes them here.
 * Returns null for a path that has no page in this locale.
 */
export function staticCardTitle(locale: Locale, segments: readonly string[]): string | null {
  const t = getDictionary(locale)
  const [first, second, third] = segments

  // The home card carries the job title only: the name is already in the footer.
  if (segments.length === 0) return person.title
  if (segments.length === 1) {
    switch (first) {
      case 'about':
        return t.about.title
      case 'cv':
        return 'CV'
      case 'projects':
        return t.projects.title
      case 'writing':
        return t.writing.title
      case 'investing':
        return t.investing.title
      case 'bookshelf':
        return t.bookshelf.title
      case 'resources':
        return t.resources.title
      case 'photos':
        return photos.length > 0 ? t.photos.title : null
      default:
        return null
    }
  }
  if (segments.length === 2 && third === undefined) {
    if (first === 'projects' && second === kvittoTool.slug) return kvittoTool.name
    if (first === 'projects' && second === agentTool.slug) return agentTool.name
    if (first === 'projects') return getProject(locale, second)?.name ?? null
    if (first === 'cases') return getCase(locale, second)?.title ?? null
  }
  return null
}
