import { expect, test } from '@playwright/test'
import { agentTool } from '../src/lib/agent-tool'
import { noOverflow, open } from './proof'

const locales = [
  { prefix: '', locale: 'en', back: 'Home' },
  { prefix: '/tr', locale: 'tr', back: 'Ana sayfa' },
] as const

for (const { prefix, locale, back } of locales) {
  const copy = agentTool.copy[locale]
  const url = `${prefix}${agentTool.path}`

  test(`${url} opens with sections, limits and no download or signup link`, async ({ page }) => {
    const response = await open(page, url, 1280)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: agentTool.name, exact: true })).toBeVisible()
    await expect(page.locator('article').getByText(agentTool.betaLabel, { exact: true })).toBeVisible()
    await expect(page.locator('article h2')).toHaveText([
      ...copy.sections.map((section) => section.title),
      copy.limits.title,
    ])
    await expect(page.locator('article li')).toHaveText([...copy.limits.items])
    await expect(page.locator('article form, article input, article button, article a[download]')).toHaveCount(0)
    const hrefs = await page.locator('article a').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
    expect(hrefs).toEqual([`${prefix || '/'}#tool-title`, `${prefix}/cases/agent-orchestration`])
    await expect(page.locator('article a').first()).toContainText(back)
    await expect(page.locator('figure img:visible')).toHaveCount(3)
  })

  for (const width of [360, 390, 728, 1280]) {
    test(`${url} and home block fit ${width}px`, async ({ page }) => {
      await open(page, url, width)
      await noOverflow(page)
      await expect(page.locator('figure img:visible')).toHaveCount(3)

      // The suite runs without a metrics source, so stats are null here.
      await open(page, prefix || '/', width)
      await noOverflow(page)
      const block = page.locator('section[aria-labelledby="tool-title"]')
      await expect(block.getByRole('heading', { name: agentTool.name, exact: true })).toBeVisible()
      await expect(block.getByText(agentTool.betaLabel, { exact: true })).toBeVisible()
      await expect(block.locator('a')).toHaveCount(1)
      await expect(block.getByRole('link', { name: copy.homeLink, exact: true })).toHaveAttribute('href', url)
      await expect(block.locator('img:visible')).toHaveCount(1)
      const usage = await page.locator('section[aria-labelledby="usage-title"]').boundingBox()
      const tool = await block.boundingBox()
      const quality = await page.locator('section[aria-labelledby="quality-title"]').boundingBox()
      expect(usage!.y + usage!.height).toBeLessThanOrEqual(tool!.y + 1)
      expect(tool!.y + tool!.height).toBeLessThanOrEqual(quality!.y + 1)
    })
  }
}

test('the sitemap lists the tool page in both languages and the project index still has two products', async ({ page, request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  expect(xml).toContain(`<loc>https://ardaipek.net${agentTool.path}</loc>`)
  expect(xml).toContain(`<loc>https://ardaipek.net/tr${agentTool.path}</loc>`)
  await page.goto('/projects')
  await expect(page.locator('main').getByText(agentTool.name)).toHaveCount(0)
})
