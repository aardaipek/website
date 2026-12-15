import { expect, test } from '@playwright/test'
import fs from 'node:fs'

const dir = '/tmp/career-proof'
fs.mkdirSync(dir, { recursive: true })

const widths = [
  { name: 'mobile', width: 390 },
  { name: 'tablet', width: 728 },
  { name: 'desktop', width: 1280 },
]

const pages = [
  { path: '/', name: 'home-en', quote: '125 / 127', quality: 'tests passed' },
  { path: '/tr', name: 'home-tr', quote: '125 / 127', quality: 'test geçti' },
]

for (const view of pages) {
  for (const size of widths) {
    test(`${view.name} ${size.name}`, async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: 900 })
      await page.goto(view.path)
      await expect(page.locator('h1')).toContainText('Arda')
      await expect(page.getByText(view.quote).first()).toBeVisible()
      await expect(page.getByText(view.quality).first()).toBeVisible()
      await expect(page.locator('a[href="https://app.galatafinance.com"]')).toBeVisible()
      await expect(page.locator('a[href^="mailto:ardaipek66@gmail.com"]').first()).toBeVisible()
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
      const shot = `${dir}/${view.name}-${size.width}.png`
      await page.screenshot({ path: shot, fullPage: true })
    })
  }
}

for (const view of [
  { path: '/cv', name: 'cv-en', role: 'Senior Software Developer', when: '2023 – Aug 2026' },
  { path: '/tr/cv', name: 'cv-tr', role: 'Senior Software Developer', when: '2023 – Ağu 2026' },
]) {
  for (const size of widths) {
    test(`${view.name} ${size.name}`, async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: 900 })
      await page.goto(view.path)
      await expect(page.getByRole('heading', { name: 'Prisync' })).toBeVisible()
      await expect(page.getByText(view.role).first()).toBeVisible()
      await expect(page.getByText(view.when)).toBeVisible()
      await expect(page.locator('a[href="/cv/arda-ipek-en.pdf"]')).toBeVisible()
      await expect(page.locator('a[href="/cv/arda-ipek-tr.pdf"]')).toBeVisible()
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)
      await page.screenshot({ path: `${dir}/${view.name}-${size.width}.png`, fullPage: true })
    })
  }
}

test('mobile menu closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/tr')
  const toggle = page.getByRole('button', { name: 'Menüyü aç/kapat' })
  await toggle.click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toBeHidden()
  await expect(toggle).toBeFocused()
})

test('about states Prisync in the past', async ({ page }) => {
  await page.goto('/about')
  await expect(page.getByText(/Senior Software Developer from 2023 to August 2026/)).toBeVisible()
  await page.goto('/tr/about')
  await expect(page.getByText(/2023–Ağustos 2026/).first()).toBeVisible()
  await expect(page.getByText('geliştiriyorum')).toHaveCount(0)
  await expect(page.getByText(/Mesaimin dışında/)).toHaveCount(0)
  await page.goto('/about')
  await expect(page.getByText(/Outside of work/)).toHaveCount(0)
})

test('pdf files are real documents', async ({ request }) => {
  for (const href of ['/cv/arda-ipek-en.pdf', '/cv/arda-ipek-tr.pdf']) {
    const response = await request.get(href)
    expect(response.ok()).toBeTruthy()
    expect(response.headers()['content-type'] || '').toContain('pdf')
    const body = await response.body()
    expect(body.subarray(0, 5).toString()).toBe('%PDF-')
    expect(body.length).toBeGreaterThan(2_000)
  }
})
