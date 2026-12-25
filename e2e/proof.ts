import fs from 'node:fs'
import { expect, type Page } from '@playwright/test'

export const proof = process.env.HIROO_PROOF_DIR || '/tmp/hiroo59-proof'
fs.mkdirSync(proof, { recursive: true })

export const widths = [390, 728, 1280] as const

export const locales = [
  { prefix: '', name: 'en' },
  { prefix: '/tr', name: 'tr' },
] as const

export async function open(page: Page, url: string, width: number) {
  await page.setViewportSize({ width, height: 900 })
  return page.goto(url, { waitUntil: 'load' })
}

export async function noOverflow(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(extra).toBeLessThanOrEqual(1)
}

/** Scroll every image into view, wait until it has decoded, then restore the scroll position. */
export async function settleImages(page: Page) {
  const scrollY = await page.evaluate(() => window.scrollY)
  const images = page.locator('img')
  const count = await images.count()
  for (let i = 0; i < count; i++) {
    const img = images.nth(i)
    // Hidden images (the other theme) are never loaded and cannot be scrolled to.
    if (!(await img.isVisible())) continue
    await img.scrollIntoViewIfNeeded()
    await img.evaluate(async (node) => {
      const image = node as HTMLImageElement
      if (!image.complete || image.naturalWidth === 0) {
        await new Promise<void>((resolve, reject) => {
          const timer = window.setTimeout(() => reject(new Error('image timed out')), 20_000)
          const done = (failed: boolean) => {
            window.clearTimeout(timer)
            if (failed) reject(new Error(image.currentSrc || image.src || 'image failed'))
            else resolve()
          }
          image.addEventListener('load', () => done(false), { once: true })
          image.addEventListener('error', () => done(true), { once: true })
        })
      }
      if (typeof image.decode === 'function') await image.decode()
      if (image.naturalWidth === 0) throw new Error(image.currentSrc || image.src || 'empty image')
    })
  }
  await page.evaluate((y) => window.scrollTo(0, y), scrollY)
}

export async function shot(page: Page, name: string) {
  await page.evaluate(() => document.fonts?.ready)
  await settleImages(page)
  await noOverflow(page)
  await page.screenshot({ path: `${proof}/${name}.png`, fullPage: true })
}

function contrastRatio(foreground: number[], background: number[]) {
  const channel = (value: number) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const luminance = (rgb: number[]) => 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])
  const [hi, lo] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

export async function darkShot(page: Page, name: string) {
  const toggle = page.getByRole('button', { name: /Toggle theme|Temayı değiştir/ })
  await toggle.click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  const backgroundOf = () =>
    page.evaluate(() => {
      const title = document.getElementById('page-title') ?? document.querySelector('h1')
      let node: Element | null = title
      while (node) {
        const value = getComputedStyle(node).backgroundColor
        const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
        const alpha = match?.[4] === undefined ? 1 : Number(match[4])
        if (match && alpha > 0.95) return value
        node = node.parentElement
      }
      return getComputedStyle(document.body).backgroundColor
    })
  await expect.poll(backgroundOf).toBe('rgb(12, 10, 9)')
  await page.waitForTimeout(350)
  await expect.poll(backgroundOf).toBe('rgb(12, 10, 9)')
  const contrast = await page.evaluate(() => {
    const parse = (value: string) => {
      const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
      return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null
    }
    const title = document.getElementById('page-title') ?? document.querySelector('h1')
    const foreground = getComputedStyle(title ?? document.body).color
    let node: Element | null = title
    let background = getComputedStyle(document.body).backgroundColor
    while (node) {
      const value = getComputedStyle(node).backgroundColor
      const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/)
      const alpha = match?.[4] === undefined ? 1 : Number(match[4])
      if (match && alpha > 0.95) {
        background = value
        break
      }
      node = node.parentElement
    }
    return {
      foreground: parse(foreground),
      background: parse(background),
      foregroundText: foreground,
      backgroundText: background,
    }
  })
  expect(contrast.foreground, JSON.stringify(contrast)).not.toBeNull()
  expect(contrast.background, JSON.stringify(contrast)).not.toBeNull()
  expect(
    contrastRatio(contrast.foreground!, contrast.background!),
    JSON.stringify(contrast),
  ).toBeGreaterThanOrEqual(7)
  await shot(page, name)
}
