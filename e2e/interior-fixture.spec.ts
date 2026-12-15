import { expect, test } from '@playwright/test'
import { darkShot, locales, open, shot, widths } from './proof'

test('stress list wraps one year and keeps language beside the date', async ({ page }) => {
  await open(page, '/writing', 1280)
  await expect(page.getByRole('heading', { name: '2024', exact: true })).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'I'.repeat(300) })).toBeVisible()
  await expect(page.getByText('Turkish').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: '<img onerror=alert(1)>' })).toBeVisible()
  await shot(page, 'writing-stress-en-1280')
})

for (const view of locales) {
  for (const size of widths) {
    test(`writing stress ${view.name} ${size}`, async ({ page }) => {
      test.setTimeout(180_000)
      await open(page, `${view.prefix}/writing`, size)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await shot(page, `writing-stress-${view.name}-${size}`)
      if (size === 390 && view.name === 'tr') await darkShot(page, 'writing-stress-tr-390-dark')
    })
  }
}

for (const view of locales) {
  for (const size of widths) {
    test(`article ${view.name} ${size}`, async ({ page }) => {
      await open(page, `${view.prefix}/writing/long-form`, size)
      await expect(page.getByRole('heading', { name: 'Uzun bir ölçüm notu' })).toBeVisible()
      await expect(page.locator('table')).toBeVisible()
      await expect(page.locator('img[alt="Nehir üzerinde gün batımı"]')).toBeVisible()
      await expect(page.getByText('Geniş bir tabloyu, uzun bir kod örneğini ve bir fotoğrafı kendi çerçevelerinde tutan bir not.')).toBeVisible()
      await expect(page.getByText('A note that keeps')).toHaveCount(0)
      const regions = page.getByRole('region', { name: view.name === 'tr' ? 'Yatay kaydır' : 'Scroll horizontally' })
      await expect(regions).toHaveCount(2)
      const tableRegion = regions.first()
      await tableRegion.focus()
      await expect(tableRegion).toBeFocused()
      const overflows = await regions.evaluateAll((nodes) =>
        nodes.some((node) => node.scrollWidth > node.clientWidth + 1),
      )
      expect(overflows).toBeTruthy()
      await expect(page.getByRole('link', { name: /Subscribe|abone ol/ })).toBeVisible()
      await shot(page, `article-${view.name}-${size}`)
      if (size === 1280 && view.name === 'en') await darkShot(page, 'article-en-1280-dark')
    })
  }
}

test('article canonical keeps one language and the rss link', async ({ request }) => {
  const html = await (await request.get('/writing/long-form')).text()
  expect(html).toContain('rel="canonical" href="https://ardaipek.net/tr/writing/long-form"')
  expect(html).toContain('hrefLang="tr-TR" href="https://ardaipek.net/tr/writing/long-form"')
  expect(html).not.toContain('hrefLang="en-US"')
  expect(html).not.toContain('x-default')
  expect(html).toContain('type="application/rss+xml"')
  expect(html).toContain('/rss.xml')
  expect(html).toContain('Geniş bir tabloyu, uzun bir kod örneğini')
  expect(html).not.toContain('A note that keeps')
})

test('empty article keeps the title and the way back', async ({ page }) => {
  await open(page, '/writing/empty-body', 1280)
  await expect(page.getByRole('heading', { name: 'Başlığı olan boş gövde' })).toBeVisible()
  await expect(page.locator('.prose')).toHaveCount(0)
  await expect(page.locator('#main-content').getByRole('link', { name: '← Writing' })).toBeVisible()
  await expect(page.getByText('personal')).toBeVisible()
  await shot(page, 'article-empty-en-1280')
  const missing = await page.goto('/writing/not-a-real-post')
  expect(missing?.status()).toBe(404)
})

for (const view of locales) {
  for (const size of widths) {
    test(`filled investing and resources ${view.name} ${size}`, async ({ page }) => {
      await open(page, `${view.prefix}/investing`, size)
      await expect(page.getByRole('link', { name: /On yıllık not/ })).toBeVisible()
      await expect(page.getByRole('heading', { name: /My Principles|İlkelerim/ })).toBeVisible()
      await shot(page, `investing-full-${view.name}-${size}`)
      await page.goto(`${view.prefix}/resources`)
      await expect(page.getByRole('link', { name: /Studio notes/ })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Tools' })).toBeVisible()
      const hiroo = page.getByRole('link', { name: /Hiroo Studio/ })
      await expect(hiroo).toHaveAttribute('target', '_blank')
      await expect(hiroo).toHaveAttribute('rel', /noopener/)
      await shot(page, `resources-full-${view.name}-${size}`)
    })
  }
}
