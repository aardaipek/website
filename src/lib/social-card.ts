import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createElement as h, type ReactElement } from 'react'
import { ImageResponse } from 'next/og'
import { createTextMeasurer, type TextMeasurer } from './social-card-metrics'

/** Open Graph and Twitter card size: 1200 x 630. */
export const CARD_WIDTH = 1200
export const CARD_HEIGHT = 630

/** Longer titles are cut at a word boundary so the headline stays inside the card. */
const MAX_TITLE_LENGTH = 100
const MIN_TITLE_SIZE = 60
const TITLE_WIDTH = CARD_WIDTH - 160
/** DESIGN.md headline tracking (-0.035em), applied by satori after every character. */
const LETTER_SPACING_EM = -0.035

// DESIGN.md tokens for ardaipek.net: paper, ink, note and accent.
const colors = {
  paper: '#fafaf9',
  ink: '#1c1917',
  note: '#57534e',
  accent: '#b45309',
  line: '#e7e5e4',
}

/** Family name of the card font: a modified static instance of the OFL face, so it carries its own name, not the reserved one. */
const FONT_FAMILY = 'Ardaipek Card'

const HEADLINE_FILE = 'ArdaipekCard-650.ttf'

let headlineMeasurer: TextMeasurer | undefined

function headline(): TextMeasurer {
  headlineMeasurer ??= createTextMeasurer(loadFont(HEADLINE_FILE))
  return headlineMeasurer
}

/** Width in px of a headline run at a size, with the letter spacing satori applies. */
function headlineWidth(text: string, size: number): number {
  const characters = Array.from(text).length
  return (headline().emWidth(text) + LETTER_SPACING_EM * characters) * size
}

/** Shortens a word that is too wide even at the minimum size, adding an ellipsis. Other words are kept whole. */
function fitWord(word: string): string {
  if (headlineWidth(word, MIN_TITLE_SIZE) <= TITLE_WIDTH) return word
  let kept = Array.from(word)
  do {
    kept = kept.slice(0, -1)
  } while (kept.length > 1 && headlineWidth(`${kept.join('')}…`, MIN_TITLE_SIZE) > TITLE_WIDTH)
  return `${kept.join('')}…`
}

export function cardTitle(title: string): string {
  let text = title.replace(/\s+/g, ' ').trim()
  // Cut by code points, not UTF-16 units, so an emoji is never split into a lone surrogate.
  const chars = Array.from(text)
  if (chars.length > MAX_TITLE_LENGTH) {
    const cut = chars.slice(0, MAX_TITLE_LENGTH - 1)
    const lastSpace = cut.lastIndexOf(' ')
    const kept = lastSpace > MAX_TITLE_LENGTH / 2 ? cut.slice(0, lastSpace) : cut
    text = `${kept.join('').replace(/[\s:,;–—-]+$/, '')}…`
  }
  return text.split(' ').map(fitWord).join(' ')
}

/**
 * Headline size in px: 96 for short titles, 80 and 68 for longer ones, and smaller only when the widest
 * word would not fit on one line. It never goes below 60px, which keeps the title readable in LinkedIn's small preview.
 */
export function cardTitleSize(text: string): number {
  let size = text.length <= 28 ? 96 : text.length <= 56 ? 80 : 68
  for (const word of text.split(' ')) {
    const widthEm = headline().emWidth(word) + LETTER_SPACING_EM * Array.from(word).length
    if (widthEm > 0) size = Math.min(size, Math.floor(TITLE_WIDTH / widthEm))
  }
  return Math.max(MIN_TITLE_SIZE, size)
}

export function socialCardElement(title: string): ReactElement {
  const text = cardTitle(title)
  const size = cardTitleSize(text)
  return h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        background: colors.paper,
        color: colors.ink,
        padding: '72px 80px 64px',
        fontFamily: FONT_FAMILY,
      },
    },
    h('div', { style: { width: 56, height: 4, background: colors.accent } }),
    h(
      'div',
      { style: { display: 'flex', flex: 1, alignItems: 'center', width: '100%' } },
      h(
        'div',
        {
          style: {
            display: 'flex',
            width: CARD_WIDTH - 160,
            fontSize: size,
            fontWeight: HEADLINE_WEIGHT,
            lineHeight: 1.12,
            letterSpacing: -size * 0.035,
          },
        },
        text,
      ),
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          borderTop: `2px solid ${colors.line}`,
          paddingTop: 24,
          fontSize: 30,
        },
      },
      h('span', { style: { fontWeight: HEADLINE_WEIGHT } }, 'Arda İpek'),
      h('span', { style: { fontWeight: TEXT_WEIGHT, color: colors.note } }, 'ardaipek.net'),
    ),
  )
}

/**
 * Satori only matches weights in steps of 100, so the DESIGN.md weights are registered under the
 * nearest step: 650 (headline, name) as 600 and 450 (note) as 400. The glyphs are the 650 and 450 instances.
 */
const HEADLINE_WEIGHT = 600 as const
const TEXT_WEIGHT = 400 as const

type FontFile = { file: string; weight: typeof HEADLINE_WEIGHT | typeof TEXT_WEIGHT }

const FONT_FILES: FontFile[] = [
  { file: 'ArdaipekCard-450.ttf', weight: TEXT_WEIGHT },
  { file: 'ArdaipekCard-650.ttf', weight: HEADLINE_WEIGHT },
]

const fontCache = new Map<string, ArrayBuffer>()

function loadFont(file: string): ArrayBuffer {
  const cached = fontCache.get(file)
  if (cached) return cached
  // Static TTF instances (see src/app/fonts/og). Satori cannot read WOFF2 or variable fonts.
  const bytes = readFileSync(path.join(process.cwd(), 'src/app/fonts/og', file))
  const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  fontCache.set(file, data)
  return data
}

export function renderSocialCard(title: string): ImageResponse {
  return new ImageResponse(socialCardElement(title), {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts: FONT_FILES.map(({ file, weight }) => ({
      name: FONT_FAMILY,
      data: loadFont(file),
      weight,
      style: 'normal' as const,
    })),
  })
}
