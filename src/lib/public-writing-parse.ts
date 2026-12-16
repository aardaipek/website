/**
 * Pure parser for the public ardaipek.net RSS and article HTML.
 * It never executes HTML or MDX. Callers must already have restricted the host.
 */

export const PUBLIC_WRITING_HOSTS = new Set(['www.ardaipek.net', 'ardaipek.net'])
const PUBLIC_WRITING_ORIGIN = 'https://www.ardaipek.net'
const PUBLIC_WRITING_SLUG = /^[a-z0-9-]+$/

export function publicWritingArticleUrl(item: Pick<RssItem, 'language' | 'slug'>): string {
  if (!PUBLIC_WRITING_SLUG.test(item.slug)) {
    throw new Error('invalid public writing slug')
  }
  const prefix = item.language === 'tr' ? '/tr' : ''
  const url = new URL(`${prefix}/writing/${item.slug}`, PUBLIC_WRITING_ORIGIN)
  if (url.protocol !== 'https:' || !PUBLIC_WRITING_HOSTS.has(url.hostname)) {
    throw new Error('public writing host refused')
  }
  return url.toString()
}

export type RssItem = {
  slug: string
  title: string
  date: string
  summary: string
  language: 'tr' | 'en'
}

export type SafeInline =
  | { type: 'text'; text: string }
  | { type: 'link'; label: string; href: string }

export type SafeBlock =
  | { type: 'heading'; level: 2 | 3; inlines: SafeInline[] }
  | { type: 'paragraph'; inlines: SafeInline[] }
  | { type: 'blockquote'; inlines: SafeInline[] }
  | { type: 'list'; ordered: boolean; items: SafeInline[][] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'hr' }

const CATEGORIES: Record<string, string> = {
  investment: 'investment',
  investing: 'investment',
  yatırım: 'investment',
  yatirim: 'investment',
  engineering: 'engineering',
  mühendislik: 'engineering',
  muhendislik: 'engineering',
  personal: 'personal',
  kişisel: 'personal',
  kisisel: 'personal',
}

export function publicWritingEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  if (env.HIROO_PUBLIC_WRITING !== '1') return false
  if (env.HIROO_INTERIOR_TEST === '1') return false
  if (env.NOTION_TOKEN || env.NOTION_DATABASE_ID) return false
  if (env.VERCEL) return false
  return true
}

export function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n)
      return Number.isSafeInteger(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => {
      const code = parseInt(n, 16)
      return Number.isSafeInteger(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
    })
}

function tag(block: string, name: string): string {
  const match = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i').exec(block)
  return match ? decodeXml(match[1].trim()) : ''
}

export function parseRss(xml: string): RssItem[] {
  const items: RssItem[] = []
  for (const block of xml.split(/<item\b[^>]*>/i).slice(1)) {
    const link = tag(block, 'link')
    let url: URL
    try {
      url = new URL(link)
    } catch {
      continue
    }
    if (url.protocol !== 'https:' || !PUBLIC_WRITING_HOSTS.has(url.hostname)) continue
    const path = url.pathname.match(/^(?:\/(tr|en))?\/writing\/([a-z0-9-]+)\/?$/)
    if (!path) continue
    const published = Date.parse(tag(block, 'pubDate'))
    if (!Number.isFinite(published)) continue
    const title = tag(block, 'title').replace(/\s+/g, ' ').trim().slice(0, 300)
    if (!title) continue
    const language: 'tr' | 'en' = path[1] === 'tr' ? 'tr' : 'en'
    items.push({
      slug: path[2],
      language,
      title,
      date: new Date(published).toISOString(),
      summary: tag(block, 'description').replace(/\s+/g, ' ').trim().slice(0, 600),
    })
  }
  return items
}

/**
 * Normalizes English and Turkish category labels without breaking ASCII `I`
 * (e.g. `Investment` / `INVESTMENT` must not become Turkish dotless `ınvestment`).
 */
function lookupCategory(label: string): string | null {
  const trimmed = label.trim()
  if (!trimmed) return null
  const ascii = trimmed.toLowerCase().replace(/\u0307/g, '')
  if (CATEGORIES[ascii]) return CATEGORIES[ascii]
  const turkish = trimmed.toLocaleLowerCase('tr-TR').replace(/\u0307/g, '')
  if (CATEGORIES[turkish]) return CATEGORIES[turkish]
  return null
}

export function canonicalCategory(label: string): string {
  return lookupCategory(label) ?? label.trim().slice(0, 48)
}

export function isInvestmentCategory(category: string): boolean {
  return canonicalCategory(category) === 'investment'
}

export function extractCategory(html: string): string {
  const proseAt = html.search(/class="[^"]*\bprose\b/i)
  const head = proseAt > 0 ? html.slice(Math.max(0, proseAt - 2500), proseAt) : html.slice(0, 4000)
  const spans = [...head.matchAll(/<span\b(?![^>]*aria-hidden)[^>]*>([^<]{1,48})<\/span>/gi)]
  for (const span of spans) {
    const text = decodeXml(span[1]).replace(/\s+/g, ' ').trim()
    const matched = lookupCategory(text)
    if (matched) return matched
  }
  const aside = /<aside\b[^>]*>([\s\S]*?)<\/aside>/i.exec(html)
  if (aside) {
    const paragraph = /<p\b[^>]*>([^<]{1,48})<\/p>/i.exec(aside[1])
    if (paragraph) return canonicalCategory(decodeXml(paragraph[1]))
  }
  return ''
}

/**
 * Extracts the `.prose` div inner HTML by scanning the ORIGINAL string with regex.
 * Avoids `html.toLowerCase()` because Turkish `İ` expands to 2 UTF-16 code units (`i\u0307`)
 * and shifts subsequent indices past `</div>`, producing trailing `<` garbage.
 */
export function extractProse(html: string): string {
  const match = /<div\b[^>]*class="[^"]*\bprose\b[^"]*"[^>]*>/i.exec(html)
  if (!match) return ''
  const start = match.index + match[0].length
  const divTag = /<(\/?)div(?:\s|>|\/)/gi
  divTag.lastIndex = start
  let depth = 1
  let next: RegExpExecArray | null
  while ((next = divTag.exec(html)) !== null) {
    if (next[1] === '/') {
      depth -= 1
      if (depth === 0) return html.slice(start, next.index)
    } else {
      depth += 1
    }
  }
  return ''
}

function safeUrl(value: string): string | null {
  const href = decodeXml(value).trim()
  if (href.startsWith('mailto:')) {
    const address = href.slice('mailto:'.length).split('?')[0]
    return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address) ? `mailto:${address}` : null
  }
  try {
    const url = new URL(href)
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null
    return url.toString()
  } catch {
    return null
  }
}

function cleanPlain(value: string): string {
  return decodeXml(value.replace(/<[^>]+>/g, ' '))
    .replace(/\u0000/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function stripDangerous(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe\b[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object\b[\s\S]*?<\/object>/gi, '')
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '')
    .replace(/<embed\b[^>]*>/gi, '')
}

function extractInlines(fragment: string): SafeInline[] {
  const normalized = fragment.replace(/<br\s*\/?>/gi, ' ')
  const anchorPattern = /<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi
  const nodes: SafeInline[] = []
  let last = 0
  let match: RegExpExecArray | null

  const pushText = (raw: string) => {
    const text = decodeXml(raw.replace(/<[^>]+>/g, ''))
      .replace(/\u0000/g, '')
      .replace(/\s+/g, ' ')
    if (!text) return
    const prev = nodes[nodes.length - 1]
    if (prev && prev.type === 'text') {
      prev.text = `${prev.text}${text}`.replace(/\s+/g, ' ')
    } else {
      nodes.push({ type: 'text', text })
    }
  }

  while ((match = anchorPattern.exec(normalized)) !== null) {
    if (match.index > last) pushText(normalized.slice(last, match.index))
    const href = safeUrl(match[1] ?? match[2] ?? '')
    const label = cleanPlain(match[3] ?? '').slice(0, 300)
    if (href && label) {
      nodes.push({ type: 'link', label, href })
    } else if (label) {
      pushText(label)
    }
    last = match.index + match[0].length
  }
  if (last < normalized.length) pushText(normalized.slice(last))

  if (nodes.length > 0 && nodes[0].type === 'text') {
    nodes[0].text = nodes[0].text.replace(/^\s+/, '')
    if (!nodes[0].text) nodes.shift()
  }
  if (nodes.length > 0 && nodes[nodes.length - 1].type === 'text') {
    const tail = nodes[nodes.length - 1]
    if (tail.type === 'text') {
      tail.text = tail.text.replace(/\s+$/, '')
      if (!tail.text) nodes.pop()
    }
  }

  return nodes
}

function parseTable(tableHtml: string): SafeBlock | null {
  const headers: string[] = []
  const rows: string[][] = []
  const trPattern = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi
  const cellPattern = /<(t[hd])\b[^>]*>([\s\S]*?)<\/\1>/gi
  let trMatch: RegExpExecArray | null

  while ((trMatch = trPattern.exec(tableHtml)) !== null) {
    const rowHtml = trMatch[1]
    const cells: { tag: string; text: string }[] = []
    let cellMatch: RegExpExecArray | null
    cellPattern.lastIndex = 0
    while ((cellMatch = cellPattern.exec(rowHtml)) !== null) {
      cells.push({
        tag: cellMatch[1].toLowerCase(),
        text: cleanPlain(cellMatch[2]).slice(0, 400),
      })
    }
    if (cells.length === 0) continue
    const isHeaderRow = headers.length === 0 && rows.length === 0 && cells.every((c) => c.tag === 'th')
    if (isHeaderRow) {
      headers.push(...cells.map((c) => c.text))
    } else {
      rows.push(cells.map((c) => c.text))
    }
  }

  if (headers.length === 0 && rows.length === 0) return null
  return { type: 'table', headers, rows }
}

/**
 * Parses article prose HTML into safe structured blocks (headings, paragraphs, lists,
 * blockquotes, horizontal rules, and structured tables). Never preserves raw HTML or scripts.
 */
export function htmlToSafeBlocks(html: string): SafeBlock[] {
  const source = stripDangerous(html)
  const blocks: SafeBlock[] = []
  const blockPattern =
    /<(table)\b[^>]*>[\s\S]*?<\/\1>|<(h[1-6])\b[^>]*>([\s\S]*?)<\/\2>|<(ul|ol)\b[^>]*>([\s\S]*?)<\/\4>|<(blockquote)\b[^>]*>([\s\S]*?)<\/\6>|<(p)\b[^>]*>([\s\S]*?)<\/\8>|<hr\b[^>]*\/?>/gi

  let last = 0
  let match: RegExpExecArray | null

  const pushLoose = (raw: string) => {
    const trimmed = cleanPlain(raw)
    if (!trimmed) return
    const inlines = extractInlines(raw)
    if (inlines.length > 0) blocks.push({ type: 'paragraph', inlines })
  }

  while ((match = blockPattern.exec(source)) !== null) {
    if (match.index > last) pushLoose(source.slice(last, match.index))

    if (match[1]) {
      const table = parseTable(match[0])
      if (table) blocks.push(table)
    } else if (match[2]) {
      const levelNum = Number(match[2].slice(1))
      const inlines = extractInlines(match[3] ?? '')
      if (inlines.length > 0) {
        blocks.push({ type: 'heading', level: levelNum >= 3 ? 3 : 2, inlines })
      }
    } else if (match[4]) {
      const ordered = match[4].toLowerCase() === 'ol'
      const items: SafeInline[][] = []
      const liPattern = /<li\b[^>]*>([\s\S]*?)<\/li>/gi
      let liMatch: RegExpExecArray | null
      while ((liMatch = liPattern.exec(match[5] ?? '')) !== null) {
        const inlines = extractInlines(liMatch[1] ?? '')
        if (inlines.length > 0) items.push(inlines)
      }
      if (items.length > 0) blocks.push({ type: 'list', ordered, items })
    } else if (match[6]) {
      const inlines = extractInlines(match[7] ?? '')
      if (inlines.length > 0) blocks.push({ type: 'blockquote', inlines })
    } else if (match[8]) {
      const inlines = extractInlines(match[9] ?? '')
      if (inlines.length > 0) blocks.push({ type: 'paragraph', inlines })
    } else {
      blocks.push({ type: 'hr' })
    }

    last = match.index + match[0].length
  }

  if (last < source.length) pushLoose(source.slice(last))
  return blocks
}

function inlinesToText(inlines: SafeInline[]): string {
  return inlines
    .map((node) => (node.type === 'link' ? `[${node.label.replace(/[\[\]]/g, '')}](${node.href})` : node.text))
    .join('')
}

/** Turns article HTML into clean paragraphs, headings, lists, tables and https/mailto links. */
export function htmlToSafeText(html: string): string {
  const blocks = htmlToSafeBlocks(html)
  const parts: string[] = []
  for (const block of blocks) {
    switch (block.type) {
      case 'heading':
        parts.push(`${block.level === 3 ? '###' : '##'} ${inlinesToText(block.inlines)}`)
        break
      case 'paragraph':
        parts.push(inlinesToText(block.inlines))
        break
      case 'blockquote':
        parts.push(`> ${inlinesToText(block.inlines)}`)
        break
      case 'list':
        parts.push(
          block.items
            .map((item, idx) => `${block.ordered ? `${idx + 1}.` : '-'} ${inlinesToText(item)}`)
            .join('\n'),
        )
        break
      case 'table': {
        const lines: string[] = []
        if (block.headers.length > 0) {
          lines.push(`| ${block.headers.join(' | ')} |`)
          lines.push(`| ${block.headers.map(() => '---').join(' | ')} |`)
        }
        for (const row of block.rows) {
          lines.push(`| ${row.join(' | ')} |`)
        }
        parts.push(lines.join('\n'))
        break
      }
      case 'hr':
        parts.push('---')
        break
    }
  }
  return parts
    .join('\n\n')
    .replace(/\u0000/g, '')
    .trim()
    .slice(0, 80_000)
}
