import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from '@playwright/test'
import { darkShot, locales, open, proof, shot, widths } from './proof'

const templates = [
  { path: '/writing', name: 'writing', heading: /Writing|Yazılar/ },
  { path: '/investing', name: 'investing', heading: /Investing|Yatırım/ },
  { path: '/projects', name: 'projects', heading: /Projects|Projeler/ },
  { path: '/projects/receipts', name: 'project-receipts', heading: 'Receipts' },
  { path: '/projects/kvitto', name: 'project-kvitto', heading: 'Kvitto' },
  { path: '/resources', name: 'resources', heading: /Resources|Kaynaklar/ },
  { path: '/bookshelf', name: 'bookshelf', heading: /Bookshelf|Kitaplık/ },
  { path: '/photos', name: 'photos', heading: /Photos|Fotoğraflar/ },
  { path: '/about', name: 'about', heading: /About|Hakkımda/ },
  { path: '/missing-page', name: '404', heading: '404' },
]

const removed = [
  'hiroo-studio',
  'shopthread',
  'place-timer',
  'mulk',
  'find-best-scooter',
  'sinyal-lab',
  'shiploud',
  'ardaipek-net',
]

for (const view of locales) {
  for (const size of widths) {
    for (const template of templates) {
      test(`${template.name} ${view.name} ${size}`, async ({ page }) => {
        if (template.name === 'photos') test.setTimeout(180_000)
        const response = await open(page, `${view.prefix}${template.path}`, size)
        if (template.name === '404') expect(response?.status()).toBe(404)
        else expect(response?.ok()).toBeTruthy()
        await expect(page.getByRole('heading', { level: 1, name: template.heading })).toBeVisible()
        await shot(page, `${template.name}-${view.name}-${size}`)
        if (template.name === 'photos' && size === 390) {
          const frames = await page.locator('[data-template=photos] img').evaluateAll((nodes) =>
            nodes.map((node) => ({
              width: (node as HTMLImageElement).naturalWidth,
              sizes: node.getAttribute('sizes') || '',
              rendered: Math.round(node.getBoundingClientRect().width),
            })),
          )
          expect(frames).toHaveLength(10)
          expect(frames.every((frame) => frame.width > 0)).toBeTruthy()
          expect(frames.every((frame) => frame.sizes.endsWith('calc(100vw - 40px)'))).toBeTruthy()
          expect(frames.some((frame) => frame.rendered >= 340)).toBeTruthy()
        }
        if (size === 1280 && view.name === 'en') {
          await darkShot(page, `${template.name}-en-1280-dark`)
        }
      })
    }
  }
}

test('project details, plain rows and evidence stay intact', async ({ page }) => {
  await open(page, '/projects', 1280)
  await expect(page.getByRole('link', { name: /Mülk/ })).toHaveCount(0)
  await expect(page.getByRole('link', { name: /ardaipek\.net/ })).toHaveCount(0)
  await expect(page.locator('[data-template=projects]').getByText('↗')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Receipts/ })).toBeVisible()

  for (const slug of ['galata-finance', 'receipts']) {
    const response = await page.goto(`/projects/${slug}`)
    expect(response?.ok()).toBeTruthy()
    await expect(page.locator('#main-content').getByRole('link', { name: '← Projects' })).toBeVisible()
    await expect(page.getByText('Solo, agentic')).toBeVisible()
  }

  for (const slug of removed) {
    const missingProject = await page.goto(`/tr/projects/${slug}`)
    expect(missingProject?.status()).toBe(404)
  }

  await page.goto('/projects/receipts')
  const measured = page.getByRole('heading', { name: 'What was measured' })
  await expect(measured).toBeVisible()
  await expect(page.getByText('125 / 127')).toBeVisible()
  await expect(page.locator('[class*=ticks] i')).toHaveCount(127)
  await expect(page.getByText('3 synthetic chats, 5 configurations').first()).toBeVisible()
  await expect(page.locator('figcaption', { hasText: 'Response time by configuration' })).toBeVisible()
  await expect(page.locator('figure [role="img"]')).toHaveCount(5)
  const lastTickBox = await page.locator('[data-axis="ticks"] span').last().boundingBox()
  expect(lastTickBox).not.toBeNull()
  expect(lastTickBox!.height).toBeLessThanOrEqual(22)
  const external = page.locator('a[href="https://apps.apple.com/app/id6816905001"]')
  await expect(external).toHaveAttribute('target', '_blank')
  await expect(external).toHaveAttribute('rel', /noopener/)

  const missing = await page.goto('/projects/mulk')
  expect(missing?.status()).toBe(404)
})

test('about keeps the past Prisync line, CV and email', async ({ page }) => {
  await open(page, '/about', 1280)
  await expect(page.getByText(/June 2023 to September 2026/)).toBeVisible()
  await expect(page.locator('#main-content').getByRole('link', { name: 'CV' })).toBeVisible()
  await expect(page.locator('a[href="mailto:ardaipek66@gmail.com"]')).toBeVisible()
  await expect(page.locator('img[alt="Arda Ipek"]')).toBeVisible()
  await page.goto('/tr/about')
  await expect(page.getByText(/Haz 2023 – Eyl 2026/).first()).toBeVisible()
  await expect(page.getByText('geliştiriyorum')).toHaveCount(0)
})

test('empty archives keep their own empty state and the way onward', async ({ page }) => {
  await open(page, '/writing', 1280)
  await expect(page.getByText('Coming soon.')).toBeVisible()
  await expect(page.getByRole('link', { name: /Subscribe to/ })).toBeVisible()
  await page.goto('/investing')
  await expect(page.getByText('No published investing notes yet.')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'My Principles' })).toBeVisible()
  await expect(page.getByText('Think in decades, not quarters.')).toBeVisible()
  await page.goto('/resources')
  await expect(page.getByText('Coming soon.')).toBeVisible()
  await page.goto('/tr/writing')
  await expect(page.getByText('Yakında.')).toBeVisible()
})

test('bookshelf has no false links and photos stay view-only', async ({ page }) => {
  await open(page, '/bookshelf', 390)
  await expect(page.getByRole('link', { name: /Clean Code/ })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Clean Code' })).toBeVisible()
  await expect(page.getByText('Robert C. Martin')).toBeVisible()
  const book = page.getByRole('heading', { name: 'Designing Data-Intensive Applications' })
  await book.evaluate((node) => {
    node.textContent = 'I'.repeat(300)
  })
  const author = page.getByText('Martin Kleppmann')
  await author.evaluate((node) => {
    node.textContent = 'A'.repeat(180)
  })
  await shot(page, 'bookshelf-en-390-long')

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/photos')
  const gallery = page.locator('[data-template=photos] ul')
  await expect(gallery.locator('a')).toHaveCount(0)
  await expect(gallery.locator('img').first()).toHaveAttribute('alt', /.+/ )
  await gallery.evaluate((node) => {
    ;[...node.children].slice(1).forEach((child) => child.remove())
  })
  await shot(page, 'photos-en-1280-single')
})

test('keyboard order, escape, zoom and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/tr/projects', 390)
  await expect(page.locator('#page-title')).not.toBeFocused()
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Ana içeriğe geç' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'arda ipek' })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'EN', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'TR', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Temayı değiştir' })).toBeFocused()
  await page.keyboard.press('Tab')
  const toggle = page.getByRole('button', { name: 'Menüyü aç/kapat' })
  await expect(toggle).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toBeHidden()
  await expect(toggle).toBeFocused()
  const duration = await page.locator('a h3').first().evaluate((node) => getComputedStyle(node).transitionDuration)
  expect(duration === '0s' || duration === '0ms').toBeTruthy()

  await page.keyboard.press('Enter')
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Ana sayfa', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Yazılar', exact: true })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/tr\/writing$/)
  await expect(page.locator('#page-title')).toBeFocused()

  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/projects/receipts')
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2'
  })
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(extra).toBeLessThanOrEqual(1)
  await page.screenshot({ path: `${proof}/project-receipts-en-1280-zoom.png`, fullPage: true })
})

test('404 is left aligned and unknown records use it', async ({ page }) => {
  await open(page, '/missing-page', 1280)
  const align = await page.locator('h1').evaluate((node) => getComputedStyle(node).textAlign)
  expect(align === 'start' || align === 'left').toBeTruthy()
  for (const path of ['/missing-page', '/writing/missing', '/projects/missing', '/tr/yok']) {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
  }
  await expect(page.getByText('Bu sayfa mevcut değil.')).toBeVisible()
})

test('seo, shell and secret-looking strings', async ({ request }) => {
  const html = await (await request.get('/projects')).text()
  expect(html).toContain('rel="canonical"')
  expect(html).toContain('hrefLang="tr-TR"')
  expect(html).toContain('max-w-[1200px]')
  const home = await (await request.get('/')).text()
  expect(home).toContain('/rss.xml')
  const rss = await request.get('/rss.xml')
  expect(rss.ok()).toBeTruthy()
  expect(rss.headers()['content-type'] || '').toContain('xml')
  for (const path of ['/', '/writing', '/projects', '/about', '/tr/cv', '/photos']) {
    const body = await (await request.get(path)).text()
    expect(body).not.toMatch(/sk-ant-|sk-proj-|ntn_|postgres:\/\/|AKIA[0-9A-Z]{16}/)
  }
})

test('interior padding breaks at 700 and 1120', async ({ page }) => {
  const pad = () => page.locator('#main-content').evaluate((node) => getComputedStyle(node).paddingLeft)
  await page.setViewportSize({ width: 680, height: 900 })
  await page.goto('/tr/projects')
  expect(await pad()).toBe('20px')
  await page.setViewportSize({ width: 700, height: 900 })
  expect(await pad()).toBe('24px')
  await page.setViewportSize({ width: 1100, height: 900 })
  expect(await pad()).toBe('24px')
  await page.setViewportSize({ width: 1120, height: 900 })
  expect(await pad()).toBe('32px')
})

test('fixture archive does not enter the shared cache or the normal site', async ({ request }) => {
  const fixture = await request.get('http://localhost:3211/writing')
  expect(fixture.ok()).toBeTruthy()
  expect(await fixture.text()).toContain('Uzun bir ölçüm notu')
  const normal = await request.get('/writing')
  const html = await normal.text()
  expect(html).toContain('Coming soon.')
  expect(html).not.toContain('Uzun bir ölçüm notu')
  const article = await request.get('/writing/long-form')
  expect(article.status()).toBe(404)

  const cacheRoot = path.join(process.cwd(), '.next/cache')
  const leaked: string[] = []
  const walk = (dir: string) => {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else if (fs.readFileSync(full).includes('Uzun bir ölçüm notu')) leaked.push(full)
    }
  }
  walk(cacheRoot)
  expect(leaked).toEqual([])
})

test('home and cv regression samples', async ({ page }) => {
  await open(page, '/', 1280)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Arda')
  await expect(page.getByText('125 / 127')).toHaveCount(0)
  await expect(page.getByRole('link', { name: /Galata Finance/ }).first()).toBeVisible()
  await shot(page, 'home-en-1280')
  await page.goto('/cv')
  await expect(page.getByRole('heading', { name: 'Prisync' })).toBeVisible()
  await expect(page.locator('a[href="/cv/arda-ipek-en.pdf"]')).toBeVisible()
  await shot(page, 'cv-en-1280')
  await page.goto('/tr/cv')
  await expect(page.getByText('Haz 2023 – Eyl 2026')).toBeVisible()
  await shot(page, 'cv-tr-1280')
})
