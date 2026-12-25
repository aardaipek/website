import { readFileSync } from 'node:fs'
import path from 'node:path'
import { createElement as h, type ReactElement } from 'react'
import { ImageResponse } from 'next/og'

/** Open Graph and Twitter card size: 1200 x 630. */
export const CARD_WIDTH = 1200
export const CARD_HEIGHT = 630

/** Longer titles are cut at a word boundary so the headline stays inside the card. */
const MAX_TITLE_LENGTH = 100
/** An unbroken run longer than this (a URL, say) is cut, because satori does not wrap inside a word. */
const MAX_WORD_LENGTH = 16
const MIN_TITLE_SIZE = 60
const TITLE_WIDTH = CARD_WIDTH - 160

// DESIGN.md tokens for ardaipek.net: paper, ink, note and accent.
const colors = {
  paper: '#fafaf9',
  ink: '#1c1917',
  note: '#57534e',
  accent: '#b45309',
  line: '#e7e5e4',
}

/** Family name is "Aspekta OG": a modified (static) Aspekta under OFL, so the Reserved Font Name is not used. */
const FONT_FAMILY = 'Aspekta OG'

export function cardTitle(title: string): string {
  let text = title.replace(/\s+/g, ' ').trim()
  if (text.length > MAX_TITLE_LENGTH) {
    const cut = text.slice(0, MAX_TITLE_LENGTH - 1)
    const lastSpace = cut.lastIndexOf(' ')
    const kept = lastSpace > MAX_TITLE_LENGTH / 2 ? cut.slice(0, lastSpace) : cut
    text = `${kept.replace(/[\s:,;–—-]+$/, '')}…`
  }
  return text
    .split(' ')
    .map((word) => (word.length > MAX_WORD_LENGTH ? `${word.slice(0, MAX_WORD_LENGTH - 1)}…` : word))
    .join(' ')
}

/**
 * Headline size in px. It falls with text length, and with the longest word so that word fits on one line.
 * It never goes below 60px, which keeps the title readable in LinkedIn's small preview.
 */
export function cardTitleSize(text: string): number {
  const byLength = text.length <= 28 ? 96 : text.length <= 56 ? 80 : 68
  const longestWord = Math.max(1, ...text.split(' ').map((word) => word.length))
  // Wide capitals (M, W) are about 0.9em in Aspekta at this weight, so the estimate is conservative.
  const byWord = Math.floor(TITLE_WIDTH / (longestWord * 0.9))
  return Math.max(MIN_TITLE_SIZE, Math.min(byLength, byWord))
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
  { file: 'AspektaOG-450.ttf', weight: TEXT_WEIGHT },
  { file: 'AspektaOG-650.ttf', weight: HEADLINE_WEIGHT },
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
