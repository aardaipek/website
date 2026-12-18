import { expect, test } from '@playwright/test'
import { darkShot, open, proof, shot } from './proof'

const investment = [
  'aksgy-q226-inceleme',
  'sbux-q326-inceleme',
  'net-zarar-her-zaman-kotu-haber-degildir',
  'portfoyumdeki-avusturyali',
]

const allPosts = [...investment, 'japonya-seyahatnamesi', 'iki-kuyruk-bullmq-rabbitmq']

test('live public writing renders 6 Turkish posts, 4 investing notes, separated titles/summaries, and safe structured tables', async ({
  page,
}) => {
  test.setTimeout(180_000)
  for (const width of [360, 390, 728, 1280]) {
    await open(page, '/tr', width)
    await expect(page.getByRole('heading', { name: 'Yazılar' })).toBeVisible()
    await expect(page.getByRole('link', { name: /AKSGY Q226 Rapor/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Net zarar her zaman kötü haber değildir/ })).toBeVisible()
    await expect(page.getByText('125 / 127')).toHaveCount(0)

    // Verify title and summary are separated vertically (not touching inline)
    const firstEntry = page.locator('section[aria-labelledby="investing-title"] a[href*="/writing/"]').first()
    const titleBox = await firstEntry.locator('strong').boundingBox()
    const summaryBox = await firstEntry.locator('small').boundingBox()
    expect(titleBox).not.toBeNull()
    expect(summaryBox).not.toBeNull()
    expect(summaryBox!.y).toBeGreaterThanOrEqual(titleBox!.y + 14)

    await shot(page, `live-home-tr-${width}`)
    if (width === 1280) {
      await darkShot(page, 'live-home-tr-1280-dark')
      await page.evaluate(() => localStorage.removeItem('theme'))
    }
  }

  await open(page, '/', 1280)
  await expect(page.getByRole('heading', { name: 'Writing' })).toBeVisible()
  await expect(page.getByRole('link', { name: /AKSGY Q226 Rapor/ })).toBeVisible()
  await shot(page, 'live-home-en-1280')
  await darkShot(page, 'live-home-en-1280-dark')
  await page.evaluate(() => localStorage.removeItem('theme'))

  await open(page, '/tr/writing', 1280)
  for (const slug of allPosts) {
    await expect(page.locator(`a[href="/tr/writing/${slug}"]`)).toBeVisible()
  }
  await shot(page, 'live-writing-tr-1280')

  await open(page, '/tr/investing', 1280)
  for (const slug of investment) {
    await expect(page.locator(`a[href="/tr/writing/${slug}"]`)).toBeVisible()
  }
  await expect(page.locator('a[href="/tr/writing/japonya-seyahatnamesi"]')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Kullandığım araç' })).toBeVisible()
  await expect(page.locator('a[href="https://app.galatafinance.com"]')).toBeVisible()
  // Arrow spacing on investing side links
  const toolGap = await page.locator('aside a[href*="/projects/galata-finance"]').evaluate((el) => getComputedStyle(el).columnGap)
  expect(parseFloat(toolGap)).toBeGreaterThanOrEqual(4)
  await shot(page, 'live-investing-tr-1280')

  // Real financial article: structured table inside scrollable region, no trailing `<`, no raw scripts
  await open(page, '/writing/aksgy-q226-inceleme', 1280)
  await expect(page.getByRole('heading', { name: 'AKSGY Q226 Rapor' })).toBeVisible()
  const prose = page.locator('.prose')
  await expect(prose).toContainText('AKSGY')
  await expect(prose.locator('table').first()).toBeVisible()
  await expect(prose.locator('table th').first()).toBeVisible()
  await expect(prose.locator('table td').first()).toBeVisible()
  const scrollRegions = prose.locator('[role="region"][tabindex="0"]')
  expect(await scrollRegions.count()).toBeGreaterThanOrEqual(1)
  await expect(prose.locator('script')).toHaveCount(0)
  const trimmedText = ((await prose.textContent()) || '').trim()
  expect(trimmedText.endsWith('<')).toBeFalsy()
  await shot(page, 'live-article-en-1280')

  await open(page, '/tr/writing/aksgy-q226-inceleme', 390)
  await expect(page.locator('.prose table').first()).toBeVisible()
  await shot(page, 'live-article-tr-390')

  // Hover & focus visual captures
  await open(page, '/tr', 1280)
  const projectRow = page.locator('a[data-home-project="galata-finance"]').first()
  await projectRow.hover()
  await page.screenshot({ path: `${proof}/hover-galata-tr-1280.png`, fullPage: false })
  await projectRow.focus()
  await page.screenshot({ path: `${proof}/focus-galata-tr-1280.png`, fullPage: false })
  const launch = page.locator('a[href="https://app.galatafinance.com"]').first()
  await launch.focus()
  await page.screenshot({ path: `${proof}/focus-launch-tr-1280.png`, fullPage: false })
})

test('writing article keeps vertical rhythm between paragraphs and headings', async ({ page }) => {
  await open(page, '/tr/writing/aksgy-q226-inceleme', 1280)
  await expect(page.locator('.prose')).toBeVisible()
  const rhythm = await page.locator('.prose').evaluate((root) => {
    const paragraphs = Array.from(root.querySelectorAll('p'))
    const pair = paragraphs.find((p) => p.nextElementSibling?.tagName === 'P') ?? null
    const heading = Array.from(root.querySelectorAll('h2')).find((h) => h.previousElementSibling !== null) ?? null
    return {
      paragraphGap: pair
        ? pair.nextElementSibling!.getBoundingClientRect().top - pair.getBoundingClientRect().bottom
        : null,
      headingMarginTop: heading ? parseFloat(getComputedStyle(heading).marginTop) : null,
    }
  })
  expect(rhythm.paragraphGap).not.toBeNull()
  expect(rhythm.paragraphGap!).toBeGreaterThan(0)
  expect(rhythm.headingMarginTop).not.toBeNull()
  expect(rhythm.headingMarginTop!).toBeGreaterThan(0)
})
