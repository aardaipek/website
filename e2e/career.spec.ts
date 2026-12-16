import { expect, test } from '@playwright/test'
import { darkShot, noOverflow, open, proof, settleImages, shot } from './proof'

const widths = [
  { name: '360', width: 360 },
  { name: '390', width: 390 },
  { name: '728', width: 728 },
  { name: '1280', width: 1280 },
]

const pages = [
  { path: '/', name: 'home-en' },
  { path: '/tr', name: 'home-tr' },
]

for (const view of pages) {
  for (const size of widths) {
    test(`${view.name} ${size.name}`, async ({ page }) => {
      await open(page, view.path, size.width)
      await expect(page.locator('h1')).toContainText('Arda')
      await expect(page.getByText('125 / 127')).toHaveCount(0)
      await expect(
        page.getByText(/Shopthread|Place Timer|Shiploud|Örnek veri|Sample data|Nasıl sayıldı|How I counted|Son başlatma|Last start|En yoğun saat|Peak hour/),
      ).toHaveCount(0)
      // AI Usage must not show the removed Kaynaklar/Sources T3... line
      const usageSection = page.locator('section[aria-labelledby="usage-title"]')
      await expect(usageSection).toBeVisible()
      await expect(usageSection.getByText(/Kaynaklar|Sources|Claude Code/)).toHaveCount(0)
      // Engineering quality must not leak Receipts 98 proxy test
      const qualitySection = page.locator('section[aria-labelledby="quality-title"]')
      await expect(qualitySection).toBeVisible()
      await expect(qualitySection.getByText(/98|proxy/i)).toHaveCount(0)

      await expect(page.locator('a[href="https://app.galatafinance.com"]')).toBeVisible()
      await expect(page.locator('a[href="https://apps.apple.com/app/id6816905001"]')).toBeVisible()
      await expect(page.locator('a[href^="mailto:ardaipek66@gmail.com"]').first()).toBeVisible()
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)

      // Newsletter image must be visible in full with natural 3:4 aspect ratio (no cropping)
      const newsletterImg = page.locator('aside[aria-labelledby="newsletter-title"] img')
      await expect(newsletterImg).toBeVisible()
      await settleImages(page)
      const ratioCheck = await newsletterImg.evaluate((node) => {
        const img = node as HTMLImageElement
        const rect = img.getBoundingClientRect()
        return {
          naturalRatio: img.naturalWidth / img.naturalHeight,
          renderedRatio: rect.width / rect.height,
          naturalWidth: img.naturalWidth,
        }
      })
      expect(ratioCheck.naturalWidth).toBeGreaterThan(0)
      expect(Math.abs(ratioCheck.naturalRatio - ratioCheck.renderedRatio)).toBeLessThan(0.05)

      // At 728px, right rail must pack Newsletter -> Apps without a large empty gap
      if (size.width === 728) {
        const nlBox = await page.locator('aside[aria-labelledby="newsletter-title"]').boundingBox()
        const appsBox = await page.locator('section[aria-label="Uygulamalar"], section[aria-label="Apps"]').boundingBox()
        expect(nlBox).not.toBeNull()
        expect(appsBox).not.toBeNull()
        expect(appsBox!.y - (nlBox!.y + nlBox!.height)).toBeLessThan(80)
      }

      await shot(page, `${view.name}-${size.width}`)
      await darkShot(page, `${view.name}-${size.width}-dark`)
    })
  }
}

for (const locale of [
  { prefix: '', label: 'en', count: 2 },
  { prefix: '/tr', label: 'tr', count: 2 },
]) {
  for (const size of widths) {
    test(`projects-plain-${locale.label} ${size.name} has only Galata Finance and Receipts, no cards/photos, keyboard accessible`, async ({
      page,
    }) => {
      await open(page, `${locale.prefix}/projects`, size.width)
      const container = page.locator('[data-template="projects"]')
      await expect(container.locator('img')).toHaveCount(0)
      const links = container.locator('a[href*="/projects/"]')
      await expect(links).toHaveCount(locale.count)
      await expect(links.nth(0)).toContainText('Galata Finance')
      await expect(links.nth(1)).toContainText('Receipts')
      await expect(container.getByText(/Shopthread|Place Timer|Shiploud|Mülk/)).toHaveCount(0)
      await links.first().focus()
      await expect(links.first()).toBeFocused()
      await shot(page, `projects-plain-${locale.label}-${size.width}`)
      await darkShot(page, `projects-plain-${locale.label}-${size.width}-dark`)
    })
  }
}

for (const view of [
  { path: '/cv', name: 'cv-en', role: 'Senior Software Developer', when: 'Apr 2023 – Aug 2026', city: 'Istanbul, UTC+3' },
  { path: '/tr/cv', name: 'cv-tr', role: 'Senior Software Developer', when: 'Nis 2023 – Ağu 2026', city: 'İstanbul, UTC+3' },
]) {
  for (const size of widths) {
    test(`${view.name} ${size.name}`, async ({ page }) => {
      await open(page, view.path, size.width)
      await expect(page.getByRole('heading', { name: 'Prisync' })).toBeVisible()
      await expect(page.getByText(view.role).first()).toBeVisible()
      await expect(page.getByText(view.when)).toBeVisible()
      await expect(page.getByText(view.city)).toBeVisible()
      await expect(page.getByText(/Selected projects|Seçili projeler|REST API/)).toHaveCount(0)
      await expect(page.getByText(/C#\/\.NET/)).toBeVisible()
      await expect(page.getByText(/low-code/)).toBeVisible()
      await expect(page.locator('a[href="/cv/arda-ipek-en.pdf"]')).toBeVisible()
      await expect(page.locator('a[href="/cv/arda-ipek-tr.pdf"]')).toBeVisible()
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)

      const mainBox = await page.locator('article').first().boundingBox()
      const sideBox = await page.locator('aside').first().boundingBox()
      expect(mainBox).not.toBeNull()
      expect(sideBox).not.toBeNull()
      if (size.width >= 728) {
        // Desktop/tablet side column sits to the right of main column
        expect(sideBox!.x).toBeGreaterThan(mainBox!.x + mainBox!.width - 10)
      } else {
        // Mobile collapses to single column
        expect(sideBox!.y).toBeGreaterThanOrEqual(mainBox!.y + mainBox!.height - 10)
      }

      await shot(page, `${view.name}-${size.width}`)
      await darkShot(page, `${view.name}-${size.width}-dark`)
    })
  }
}

test('active agents live lifecycle: fresh count, fresh 0, TTL auto-hide, 20s poll, visibility, error/null/stale/offline', async ({
  page,
}) => {
  let payload: unknown = null
  let status = 200
  let hits = 0

  await page.route('**/api/active-agents', async (route) => {
    hits += 1
    if (status !== 200) {
      await route.fulfill({ status, contentType: 'application/json', body: 'null' })
      return
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify(payload),
    })
  })

  // Direct API header check
  const direct = await page.request.get('/api/active-agents')
  expect(direct.ok()).toBeTruthy()
  expect(direct.headers()['cache-control'] || '').toContain('no-store')

  await page.clock.install()
  await open(page, '/tr', 1280)
  const browserNow = () => page.evaluate(() => Date.now())

  // 1) Fresh positive count (active: 2)
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 2, fresh_for_ms: 60_000, scope: 't3' }
  await page.clock.runFor(20_500)
  await expect(page.locator('[data-active-agents="2"]')).toBeVisible()
  await expect(page.getByText('> 2 aktif ajan')).toBeVisible()
  await shot(page, 'active-live-2-tr-1280')

  // 2) Null hides count and cursor
  payload = null
  await page.clock.runFor(20_500)
  await expect(page.locator('[data-orchestration-live="true"]')).toHaveCount(0)
  await shot(page, 'active-expired-hidden-tr-1280')

  // 3) Fresh 0 is separately valid
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 0, fresh_for_ms: 60_000, scope: 't3' }
  await page.clock.runFor(20_500)
  await expect(page.locator('[data-active-agents="0"]')).toBeVisible()
  await expect(page.getByText('> 0 aktif ajan')).toBeVisible()
  await shot(page, 'active-live-0-tr-1280')

  // 4) Error (HTTP 500) hides count and cursor
  status = 500
  await page.clock.runFor(20_500)
  await expect(page.locator('[data-orchestration-live="true"]')).toHaveCount(0)

  // 5) Stale sample (> 60s even if fresh_for_ms is 120000) is rejected
  status = 200
  payload = { sampled_at: new Date((await browserNow()) - 61_000).toISOString(), active: 4, fresh_for_ms: 120_000, scope: 't3' }
  await page.clock.runFor(20_500)
  await expect(page.locator('[data-orchestration-live="true"]')).toHaveCount(0)

  // 6) Visibility change revalidates immediately
  const beforeHits = hits
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 1, fresh_for_ms: 4_000, scope: 't3' }
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('[data-active-agents="1"]')).toBeVisible()
  expect(hits).toBeGreaterThan(beforeHits)

  // 7) Short TTL (4s) self-hides automatically before the next 20s poll
  await page.clock.runFor(4_500)
  await expect(page.locator('[data-orchestration-live="true"]')).toHaveCount(0)

  // 8) Offline event immediately clears active display
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 3, fresh_for_ms: 60_000, scope: 't3' }
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('[data-active-agents="3"]')).toBeVisible()
  await page.evaluate(() => {
    window.dispatchEvent(new Event('offline'))
  })
  await expect(page.locator('[data-orchestration-live="true"]')).toHaveCount(0)
})

test('reduced motion disables hover/focus transforms, shine pseudo-animation and cursor blink', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/active-agents', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ sampled_at: new Date().toISOString(), active: 2, fresh_for_ms: 60_000, scope: 't3' }),
    })
  })
  await open(page, '/tr', 1280)
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(page.locator('[data-active-agents="2"]')).toBeVisible()

  const cursorAnim = await page.locator('[data-active-agents="2"] span').last().evaluate((el) => ({
    animationName: getComputedStyle(el).animationName,
    opacity: getComputedStyle(el).opacity,
  }))
  expect(cursorAnim.animationName).toBe('none')
  expect(cursorAnim.opacity).toBe('1')

  const showcaseCard = page.locator('a[href$="/projects/galata-finance"]').first()
  await showcaseCard.hover()
  const cardTransform = await showcaseCard.evaluate((el) => getComputedStyle(el).transform)
  expect(cardTransform).toBe('none')

  const launchCard = page.locator('a[data-product="galata"]').first()
  await launchCard.focus()
  const launchState = await launchCard.evaluate((el) => ({
    afterDisplay: getComputedStyle(el, '::after').display,
    arrowTransform: getComputedStyle(el.querySelector('span[aria-hidden="true"]')!).transform,
  }))
  expect(launchState.afterDisplay).toBe('none')
  expect(launchState.arrowTransform).toBe('none')
})

test('mobile 360px long narrow, RTL/HTML safety, 200% zoom and photo decode', async ({ page }) => {
  await open(page, '/tr', 360)
  await settleImages(page)
  await noOverflow(page)

  // Stress inject RTL + emoji + unbroken Turkish İ + HTML text as plain textContent
  await page.evaluate(() => {
    const heading = document.querySelector('h1')
    if (heading) heading.textContent = 'İ'.repeat(120) + ' اختبار 👩🏽‍💻 <img onerror=alert(1)>'
  })
  await noOverflow(page)
  await page.screenshot({ path: `${proof}/worst-home-tr-360-long-rtl.png`, fullPage: true })

  await open(page, '/tr', 1280)
  await page.evaluate(() => {
    document.documentElement.style.zoom = '2'
  })
  await noOverflow(page)
  await page.screenshot({ path: `${proof}/worst-home-tr-1280-zoom200.png`, fullPage: true })

  // Mobile 360px /photos full decode check
  await open(page, '/tr/photos', 360)
  await settleImages(page)
  await noOverflow(page)
  const decoded = await page.locator('[data-template="photos"] img').evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLImageElement).naturalWidth > 0 && (node as HTMLImageElement).complete),
  )
  expect(decoded.length).toBe(10)
  expect(decoded.every(Boolean)).toBeTruthy()
  await page.screenshot({ path: `${proof}/photos-tr-360.png`, fullPage: true })
})

test('mobile menu closes with Escape', async ({ page }) => {
  await open(page, '/tr', 390)
  const toggle = page.getByRole('button', { name: 'Menüyü aç/kapat' })
  await toggle.click()
  await expect(page.locator('#mobile-menu')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toBeHidden()
  await expect(toggle).toBeFocused()
})

test('about and metadata use Backend & Applied AI Engineer and omit unfinished products', async ({ page }) => {
  for (const path of ['/', '/tr', '/about', '/tr/about', '/projects', '/tr/projects']) {
    await page.goto(path)
    const desc = await page.locator('meta[name="description"]').getAttribute('content')
    expect(desc || '').not.toMatch(/agentic engineer/i)
  }

  await page.goto('/about')
  await expect(page.getByText('Backend & Applied AI Engineer')).toBeVisible()
  await expect(page.getByText(/agentic engineer/i)).toHaveCount(0)
  await expect(page.getByText(/Senior Software Developer at Prisync from April 2023 to August 2026/)).toBeVisible()
  await expect(page.getByText(/Shopthread|Place Timer|Shiploud/)).toHaveCount(0)
  await expect(page.getByText(/Outside of work/)).toHaveCount(0)

  await page.goto('/tr/about')
  await expect(page.getByText('Backend & Applied AI Engineer')).toBeVisible()
  await expect(page.getByText(/agentic engineer/i)).toHaveCount(0)
  await expect(page.getByText(/Nis 2023 – Ağu 2026/).first()).toBeVisible()
  await expect(page.getByText('geliştiriyorum')).toHaveCount(0)
  await expect(page.getByText(/Shopthread|Place Timer|Shiploud/)).toHaveCount(0)
  await expect(page.getByText(/Mesaimin dışında/)).toHaveCount(0)
})

test('pdf files are real single-page documents', async ({ request }) => {
  for (const href of ['/cv/arda-ipek-en.pdf', '/cv/arda-ipek-tr.pdf']) {
    const response = await request.get(href)
    expect(response.ok()).toBeTruthy()
    expect(response.headers()['content-type'] || '').toContain('pdf')
    const body = await response.body()
    expect(body.subarray(0, 5).toString()).toBe('%PDF-')
    expect(body.length).toBeGreaterThan(2_000)
  }
})
