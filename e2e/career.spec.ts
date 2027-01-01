import { summary } from '../src/lib/career'
import { expect, test } from '@playwright/test'
import { darkShot, noOverflow, open, proof, settleImages, shot } from './proof'

const widths = [
  { name: '360', width: 360 },
  { name: '390', width: 390 },
  { name: '728', width: 728 },
  { name: '1280', width: 1280 },
]

function rgbContrast(fg: string, bg: string) {
  const parse = (value: string) => {
    const match = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
    return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null
  }
  const f = parse(fg)
  const b = parse(bg)
  if (!f || !b) return 0
  const channel = (value: number) => {
    const c = value / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  const lum = (rgb: number[]) => 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])
  const [hi, lo] = [lum(f), lum(b)].sort((a, b) => b - a)
  return (hi + 0.05) / (lo + 0.05)
}

const pages = [
  {
    path: '/',
    name: 'home-en',
    usageTitle: 'AI usage',
    usagePeriod: 'Last 30 days',
    qualityTitle: 'Engineering quality',
    qualitySteps: ['Scope and architecture', 'Independent review', 'Automated checks', 'Merge and release'],
    qualityStep3Checks: /tests, a build and a security scan.*Agents have to complete the required tasks before handing off/,
    qualityStep4Human: 'Releases require approval.',
    qualityLink: 'How I work',
    cvHref: '/cv',
    projectsPrefix: '/projects/',
  },
  {
    path: '/tr',
    name: 'home-tr',
    usageTitle: 'AI kullanımı',
    usagePeriod: 'Son 30 gün',
    qualityTitle: 'Mühendislik kalitesi',
    qualitySteps: ['Kapsam ve mimari', 'Bağımsız inceleme', 'Otomatik kontroller', 'Merge ve yayın'],
    qualityStep3Checks: /test, build ve güvenlik taramasından geçiyor.*Ajanların teslim için zorunlu görevleri/,
    qualityStep4Human: 'Yayın için onay gerekir.',
    qualityLink: 'Çalışma biçimim',
    cvHref: '/tr/cv',
    projectsPrefix: '/tr/projects/',
  },
]

for (const view of pages) {
  for (const size of widths) {
    test(`${view.name} ${size.name}`, async ({ page }) => {
      await open(page, view.path, size.width)
      await expect(page.locator('h1')).toContainText('Arda')
      await expect(page.getByText(view.path === '/' ? summary.en : summary.tr, { exact: true })).toBeVisible()
      await expect(page.getByText('125 / 127')).toHaveCount(0)
      await expect(
        page.getByText(
          /Shopthread|Place Timer|Shiploud|Örnek veri|Sample data|Nasıl sayıldı|How I counted|Son başlatma|Last start|En yoğun saat|Peak hour|Ajan orkestrasyonu|AI orchestration|Stüdyo geneli|Studio-wide/,
        ),
      ).toHaveCount(0)

      // A1: Single compact AI usage block, no separate orchestration heading, Sources line, or stale/last-update note
      const usageSection = page.locator('section[aria-labelledby="usage-title"]')
      await expect(usageSection).toBeVisible()
      await expect(usageSection.locator('#usage-title')).toHaveText(view.usageTitle)
      await expect(usageSection.getByText(view.usagePeriod)).toBeVisible()
      await expect(usageSection.getByText(/Kaynaklar|Sources|Claude Code/)).toHaveCount(0)
      await expect(
        usageSection.getByText(/Son güncelleme|Bu kayıt güncel değil|Last update|This record is not current/),
      ).toHaveCount(0)
      await expect(page.locator('#orchestration-title')).toHaveCount(0)

      // Verify metric order inside the single compact AI usage list when metrics are loaded
      const metricOrder = await usageSection.locator('li[data-metric]').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('data-metric')),
      )
      const canonical = ['tokens', 'running', 'reviews', 'merged-prs', 'deploys']
      let lastIndex = -1
      for (const key of metricOrder) {
        const idx = canonical.indexOf(key || '')
        expect(idx).toBeGreaterThan(lastIndex)
        lastIndex = idx
      }

      const qualitySection = page.locator('section[aria-labelledby="quality-title"]')
      await expect(qualitySection.locator('#quality-title')).toHaveText(view.qualityTitle)
      const qualitySteps = qualitySection.locator('ol > li')
      await expect(qualitySteps).toHaveCount(4)
      for (let i = 0; i < view.qualitySteps.length; i += 1) {
        await expect(qualitySteps.nth(i)).toBeVisible()
        await expect(qualitySteps.nth(i).locator('strong')).toHaveText(view.qualitySteps[i])
      }
      await expect(qualitySteps.nth(1).locator('p')).toContainText(/\bAI\b/)
      await expect(qualitySteps.nth(1).locator('p')).not.toContainText(/ya da ben|\bor I\b/)
      await expect(qualitySteps.nth(2).locator('p')).toContainText(view.qualityStep3Checks)
      await expect(qualitySteps.nth(3).locator('p')).toContainText(view.qualityStep4Human)
      await expect(qualitySection).not.toContainText(/Receipts|sentetik|synthetic|125|127|\b98\b/)
      const qualityLink = qualitySection.locator('a')
      await expect(qualityLink).toHaveAttribute('href', view.cvHref)
      await expect(qualityLink).toContainText(view.qualityLink)
      const checkQuality = async () => {
        const info = await qualitySection.evaluate((section) => {
          const list = section.querySelector('ol')!
          const items = Array.from(list.querySelectorAll('li'))
          const firstDot = getComputedStyle(items[0], '::before')
          const lastDot = getComputedStyle(items[items.length - 1], '::before')
          const firstLine = getComputedStyle(items[0], '::after')
          const lastLine = getComputedStyle(items[items.length - 1], '::after')
          const listStyle = getComputedStyle(list)
          const linkRect = section.querySelector('a')!.getBoundingClientRect()
          return {
            overflow: section.scrollWidth - section.clientWidth,
            color: getComputedStyle(items[0].querySelector('p')!).color,
            background: getComputedStyle(document.body).backgroundColor,
            listBg: listStyle.backgroundColor,
            listShadow: listStyle.boxShadow,
            listBorderWidth: parseFloat(listStyle.borderTopWidth),
            firstDotSize: [firstDot.width, firstDot.height],
            lastDotSize: [lastDot.width, lastDot.height],
            firstDotBg: firstDot.backgroundColor,
            lastDotBg: lastDot.backgroundColor,
            firstLineWidth: parseFloat(firstLine.borderLeftWidth),
            lastLineContent: lastLine.content,
            linkHeight: linkRect.height,
          }
        })
        expect(info.overflow).toBeLessThanOrEqual(1)
        expect(rgbContrast(info.color, info.background)).toBeGreaterThanOrEqual(4.5)
        expect(info.listBg).toBe('rgba(0, 0, 0, 0)')
        expect(info.listShadow).toBe('none')
        expect(info.listBorderWidth).toBe(0)
        expect(info.firstDotSize).toEqual(['6px', '6px'])
        expect(info.lastDotSize).toEqual(['6px', '6px'])
        expect(info.lastDotBg).not.toBe(info.firstDotBg)
        expect(info.firstLineWidth).toBe(1)
        expect(info.lastLineContent).toBe('none')
        expect(info.linkHeight).toBeGreaterThanOrEqual(44)
      }
      await checkQuality()

      // A4: Middle column order Writing -> Investing notes -> Projects (cardless 3 rows with real small icons)
      const writingBox = await page.locator('section[aria-labelledby="writing-title"]').boundingBox()
      const investingBox = await page.locator('section[aria-labelledby="investing-title"]').boundingBox()
      const projectsSection = page.locator('section[aria-labelledby="projects-title"]')
      const projectsBox = await projectsSection.boundingBox()
      expect(writingBox).not.toBeNull()
      expect(investingBox).not.toBeNull()
      expect(projectsBox).not.toBeNull()
      expect(writingBox!.y).toBeLessThan(investingBox!.y)
      expect(investingBox!.y).toBeLessThan(projectsBox!.y)

      const projectRows = projectsSection.locator('a[data-home-project]')
      await expect(projectRows).toHaveCount(3)
      await expect(projectRows.nth(0)).toHaveAttribute('href', `${view.projectsPrefix}galata-finance`)
      await expect(projectRows.nth(0)).toContainText('Galata Finance')
      await expect(projectRows.nth(1)).toHaveAttribute('href', `${view.projectsPrefix}receipts`)
      await expect(projectRows.nth(1)).toContainText('Receipts')
      await expect(projectRows.nth(2)).toHaveAttribute('data-home-project', 'kvitto')
      await expect(projectRows.nth(2)).toHaveAttribute('href', `${view.projectsPrefix}kvitto`)
      await expect(projectRows.nth(2)).toContainText('Kvitto')
      await expect(projectRows.nth(2)).toContainText('Open source')

      await settleImages(page)
      const iconChecks = await projectRows.locator('img').evaluateAll((nodes) =>
        nodes.map((node) => {
          const img = node as HTMLImageElement
          const rect = img.getBoundingClientRect()
          return {
            complete: img.complete,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          }
        }),
      )
      expect(iconChecks).toHaveLength(3)
      for (const icon of iconChecks) {
        expect(icon.complete).toBeTruthy()
        expect(icon.naturalWidth).toBeGreaterThanOrEqual(32)
        expect(icon.naturalHeight).toBeGreaterThanOrEqual(32)
        expect(icon.naturalWidth).toBe(icon.naturalHeight)
        expect(icon.width).toBeGreaterThanOrEqual(32)
        expect(icon.width).toBeLessThanOrEqual(48)
        expect(icon.height).toBeGreaterThanOrEqual(32)
        expect(icon.height).toBeLessThanOrEqual(48)
      }

      // Cardless row check (no boxed border around project rows)
      const firstRowStyle = await projectRows.first().evaluate((el) => {
        const s = getComputedStyle(el)
        return {
          borderTopWidth: parseFloat(s.borderTopWidth),
          borderRightWidth: parseFloat(s.borderRightWidth),
          borderBottomWidth: parseFloat(s.borderBottomWidth),
          borderLeftWidth: parseFloat(s.borderLeftWidth),
        }
      })
      expect(firstRowStyle.borderTopWidth).toBe(0)
      expect(firstRowStyle.borderRightWidth).toBe(0)
      expect(firstRowStyle.borderBottomWidth).toBe(0)
      expect(firstRowStyle.borderLeftWidth).toBe(0)

      // A5: Right quick-launch blur cards open directly in a new tab
      const galataLaunch = page.locator('a[data-product="galata"][href="https://app.galatafinance.com"]')
      const receiptsLaunch = page.locator('a[data-product="receipts"][href="https://apps.apple.com/app/id6816905001"]')
      await expect(galataLaunch).toBeVisible()
      await expect(galataLaunch).toHaveAttribute('target', '_blank')
      await expect(galataLaunch).toHaveAttribute('rel', /noopener/)
      await expect(receiptsLaunch).toBeVisible()
      await expect(receiptsLaunch).toHaveAttribute('target', '_blank')
      await expect(receiptsLaunch).toHaveAttribute('rel', /noopener/)
      await expect(page.locator('a[href^="mailto:ardaipek66@gmail.com"]').first()).toBeVisible()
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)

      // Newsletter image must be visible in full with natural 3:4 aspect ratio (no cropping)
      const newsletterImg = page.locator('aside[aria-labelledby="newsletter-title"] img')
      await expect(newsletterImg).toBeVisible()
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

      await checkQuality()
    })
  }
}

for (const locale of [
  { prefix: '', label: 'en', count: 3 },
  { prefix: '/tr', label: 'tr', count: 3 },
]) {
  for (const size of widths) {
    test(`projects-plain-${locale.label} ${size.name} has Galata Finance, Receipts and Kvitto, no cards/photos, keyboard accessible`, async ({
      page,
    }) => {
      await open(page, `${locale.prefix}/projects`, size.width)
      const container = page.locator('[data-template="projects"]')
      await expect(container.locator('img')).toHaveCount(0)
      const links = container.locator('a[href*="/projects/"]')
      await expect(links).toHaveCount(locale.count)
      await expect(links.nth(0)).toContainText('Galata Finance')
      await expect(links.nth(1)).toContainText('Receipts')
      await expect(links.nth(2)).toContainText('Kvitto')
      await expect(links.nth(2)).toContainText('Open source')
      await expect(links.nth(2)).toHaveAttribute('href', `${locale.prefix}/projects/kvitto`)
      await expect(container.getByText(/Shopthread|Place Timer|Shiploud|Mülk/)).toHaveCount(0)
      await links.first().focus()
      await expect(links.first()).toBeFocused()
      await shot(page, `projects-plain-${locale.label}-${size.width}`)
      await darkShot(page, `projects-plain-${locale.label}-${size.width}-dark`)
    })
  }
}

for (const view of [
  { path: '/cv', name: 'cv-en', role: 'Senior Software Developer', when: 'Jun 2023 – Sep 2026', city: 'Istanbul, UTC+3' },
  { path: '/tr/cv', name: 'cv-tr', role: 'Senior Software Developer', when: 'Haz 2023 – Eyl 2026', city: 'İstanbul, UTC+3' },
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
      await expect(page.getByText(/C#\/\.NET Core/)).toBeVisible()
      await expect(page.getByText(/low-code/)).toBeVisible()
      const backendDd = page.locator('article dl dt', { hasText: 'Backend' }).locator('+ dd')
      await expect(backendDd).toContainText('.NET Core')
      await expect(backendDd).not.toContainText(/C#|ASP\.NET Core|EF Core/)
      const martiJob = page.getByRole('heading', { name: 'Martı' }).locator('..')
      await expect(martiJob).toContainText('Node.js')
      await expect(martiJob).toContainText('.NET Core')
      await expect(page.locator('a[href="/cv/arda-ipek-en.pdf"]')).toBeVisible()
      await expect(page.locator('a[href="/cv/arda-ipek-tr.pdf"]')).toBeVisible()
      await expect(page.locator('a[href^="tel:"]')).toHaveCount(0)

      await expect(page.locator('article dl dt')).toHaveCount(4)
      const tr = view.path === '/tr/cv'
      await expect(page.locator('a[href*="twitter.com"], a[href*="://x.com"]')).toHaveCount(0)
      const cv = page.locator('article')
      await expect(cv.getByText(tr ? summary.tr : summary.en, { exact: true })).toBeVisible()
      await expect(cv.locator('h2')).toHaveText(tr
        ? ['SEÇİLİ AI ÇALIŞMALARI · Hiroo Studio', 'ÖNCEKİ DENEYİM', 'TEKNİK YETKİNLİKLER', 'EĞİTİM']
        : ['SELECTED AI WORK · Hiroo Studio', 'PRIOR EXPERIENCE', 'TECHNICAL SKILLS', 'EDUCATION'])
      await expect(cv.locator('h3')).toContainText(['Galata Finance', 'Receipts', 'Shiploud', 'Prisync', 'Martı', 'PrimeApps', 'De Marke Labs', 'Haliç'])
      await expect(cv).not.toContainText(/Playwright|coding agents|Kodlama ajanlarıyla/)
      await expect(cv).toContainText(tr ? '3 sentetik sohbette' : '15 runs on 3 synthetic chats')
      await expect(page.locator('aside a:not([download])')).toHaveText([
        /ardaipek.net/, /ardaipek66@gmail.com/, /linkedin.com/, /github.com/,
      ])
      const mainBox = await page.locator('article section').first().boundingBox()
      const sideBox = await page.locator('aside a[href^="mailto:"]').boundingBox()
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

test('homepage project rows navigate to Galata Finance, Receipts and Kvitto detail pages in TR and EN', async ({
  page,
}) => {
  for (const locale of [
    { home: '/', prefix: '/projects/' },
    { home: '/tr', prefix: '/tr/projects/' },
  ]) {
    for (const item of [
      { slug: 'galata-finance', heading: 'Galata Finance' },
      { slug: 'receipts', heading: 'Receipts' },
      { slug: 'kvitto', heading: 'Kvitto' },
    ]) {
      await open(page, locale.home, 1280)
      const row = page.locator(`a[data-home-project="${item.slug}"]`)
      await expect(row).toHaveAttribute('href', `${locale.prefix}${item.slug}`)
      await row.click()
      await expect(page).toHaveURL(new RegExp(`${locale.prefix}${item.slug}$`))
      await expect(page.getByRole('heading', { level: 1, name: item.heading })).toBeVisible()
    }
  }
})

test('compact AI usage shows exact 5-row metric order with dynamic numbers and keyboard-accessible token breakdown', async ({
  page,
}) => {
  test.skip(!process.env.HIROO_METRICS_READ_URL, 'requires HIROO_METRICS_READ_URL')

  await page.route('**/api/active-agents', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({
        sampled_at: new Date().toISOString(),
        active: 1,
        fresh_for_ms: 10_800_000,
        scope: 'snapshot',
      }),
    })
  })

  for (const view of [
    { path: '/', labels: ['Tokens', 'Running agents (hourly)', 'Reviews', 'Merged PRs', 'Deploys'] },
    { path: '/tr', labels: ['Token', 'Çalışan ajan (saatlik)', 'İnceleme', 'Birleşen PR', 'Dağıtım'] },
  ]) {
    await open(page, view.path, 1280)
    const usage = page.locator('section[aria-labelledby="usage-title"]')
    await expect(usage.locator('li[data-metric="running"]')).toBeVisible()
    const rows = usage.locator('li[data-metric]')
    await expect(rows).toHaveCount(5)
    const keys = await rows.evaluateAll((nodes) => nodes.map((n) => n.getAttribute('data-metric')))
    expect(keys).toEqual(['tokens', 'running', 'reviews', 'merged-prs', 'deploys'])
    for (let i = 0; i < view.labels.length; i += 1) {
      await expect(rows.nth(i)).toContainText(view.labels[i])
    }

    // Token breakdown popover opens via keyboard and closes on Escape
    const breakdownButton = usage.locator('li[data-metric="tokens"] button')
    await breakdownButton.focus()
    await page.keyboard.press('Enter')
    await expect(breakdownButton).toHaveAttribute('aria-expanded', 'true')
    const panelId = await breakdownButton.getAttribute('aria-controls')
    expect(panelId).toBeTruthy()
    await expect(page.locator(`#${panelId}`)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(breakdownButton).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator(`#${panelId}`)).toBeHidden()
  }
})

test('active agents snapshot lifecycle: inline row, fresh count, fresh 0, cursor states, TTL expiry, poll, visibility, error/null/stale/offline', async ({
  page,
}) => {
  let payload: unknown = null
  let status = 200
  let hits = 0
  const freshMs = 10_800_000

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
  const usageSection = page.locator('section[aria-labelledby="usage-title"]')
  const runningRow = usageSection.locator('li[data-metric="running"]')
  const cursor = runningRow.locator('[data-cursor]')

  // 1) Fresh positive count (active: 2) renders inline with blinking cursor and honest snapshot tooltip
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 2, fresh_for_ms: freshMs, scope: 'snapshot' }
  await page.clock.runFor(60_500)
  await expect(runningRow).toBeVisible()
  await expect(runningRow).toHaveAttribute('data-active-agents', '2')
  await expect(runningRow).toContainText('2')
  await expect(runningRow).toContainText('Çalışan ajan (saatlik)')
  await expect(runningRow).toHaveAttribute('title', /Saatlik kesit/)
  await expect(cursor).toHaveAttribute('data-cursor', 'active')
  await expect(page.locator('#orchestration-title')).toHaveCount(0)
  await expect(page.getByText('> 2 aktif ajan')).toHaveCount(0)
  await shot(page, 'active-live-2-tr-1280')

  // 2) Null clears only the count and switches cursor to idle
  payload = null
  await page.clock.runFor(60_500)
  await expect(runningRow).toContainText('Ölçüm yok')
  await expect(runningRow).not.toHaveAttribute('data-active-agents')
  await expect(cursor).toHaveAttribute('data-cursor', 'idle')
  await expect(cursor).toHaveCSS('animation-name', 'none')
  await shot(page, 'active-unavailable-tr-1280')

  // 3) Fresh 0 is separately valid, visible, and renders dimmed static cursor
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 0, fresh_for_ms: freshMs, scope: 'snapshot' }
  await page.clock.runFor(60_500)
  await expect(runningRow).toBeVisible()
  await expect(runningRow).toHaveAttribute('data-active-agents', '0')
  await expect(runningRow).toContainText('0')
  await expect(runningRow).toContainText('Çalışan ajan (saatlik)')
  await expect(cursor).toHaveAttribute('data-cursor', 'idle')
  await expect(cursor).toHaveCSS('animation-name', 'none')
  await shot(page, 'active-live-0-tr-1280')

  // 4) Error (HTTP 500) clears count
  status = 500
  await page.clock.runFor(60_500)
  await expect(runningRow).toContainText('Ölçüm yok')
  await expect(runningRow).not.toHaveAttribute('data-active-agents')

  // 5) Stale snapshot (> 3h even if fresh_for_ms is larger) is rejected
  status = 200
  payload = {
    sampled_at: new Date((await browserNow()) - freshMs - 1_000).toISOString(),
    active: 4,
    fresh_for_ms: freshMs * 2,
    scope: 'snapshot',
  }
  await page.clock.runFor(60_500)
  await expect(runningRow).toContainText('Ölçüm yok')
  await expect(runningRow).not.toHaveAttribute('data-active-agents')

  // 6) Visibility change revalidates immediately
  const beforeHits = hits
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 1, fresh_for_ms: 4_000, scope: 'snapshot' }
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(runningRow).toHaveAttribute('data-active-agents', '1')
  expect(hits).toBeGreaterThan(beforeHits)

  // 7) Short TTL (4s) clears count automatically before the next poll
  await page.clock.runFor(4_500)
  await expect(runningRow).toContainText('Ölçüm yok')
  await expect(runningRow).not.toHaveAttribute('data-active-agents')

  // 8) Offline event immediately clears active display
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 3, fresh_for_ms: freshMs, scope: 'snapshot' }
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(runningRow).toHaveAttribute('data-active-agents', '3')
  await page.evaluate(() => {
    window.dispatchEvent(new Event('offline'))
  })
  await expect(runningRow).toContainText('Ölçüm yok')
  await expect(runningRow).not.toHaveAttribute('data-active-agents')

  // 9) EN locale displays honest "Running agents (hourly)" label and snapshot tooltip
  payload = { sampled_at: new Date(await browserNow()).toISOString(), active: 1, fresh_for_ms: freshMs, scope: 'snapshot' }
  await open(page, '/', 1280)
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
  })
  const enRow = page.locator('section[aria-labelledby="usage-title"] li[data-metric="running"]')
  await expect(enRow).toBeVisible()
  await expect(enRow).toHaveAttribute('data-active-agents', '1')
  await expect(enRow).toContainText('1')
  await expect(enRow).toContainText('Running agents (hourly)')
  await expect(enRow).toHaveAttribute('title', /Hourly snapshot/)
})

test('active agents aborts in-flight fetch on offline, keeps the count cleared if delayed response settles, and restores fresh sample on online', async ({
  page,
}) => {
  let mode: 'initial' | 'delay' | 'online' | 'stale-error' | 'fresh-after-race' = 'initial'
  let delayedStartedResolve: (() => void) | null = null
  const delayedStarted = new Promise<void>((resolve) => {
    delayedStartedResolve = resolve
  })
  let releaseDelayed: (() => void) | null = null
  const delayedGate = new Promise<void>((resolve) => {
    releaseDelayed = resolve
  })
  let staleErrorStartedResolve: (() => void) | null = null
  const staleErrorStarted = new Promise<void>((resolve) => {
    staleErrorStartedResolve = resolve
  })
  let releaseStaleError: (() => void) | null = null
  const staleErrorGate = new Promise<void>((resolve) => {
    releaseStaleError = resolve
  })
  let abortedRequests = 0

  page.on('requestfailed', (request) => {
    if (request.url().includes('/api/active-agents')) {
      abortedRequests += 1
    }
  })

  await page.route('**/api/active-agents', async (route) => {
    if (mode === 'initial') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' },
        body: JSON.stringify({ sampled_at: new Date().toISOString(), active: 3, fresh_for_ms: 10_800_000, scope: 'snapshot' }),
      })
      return
    }
    if (mode === 'delay') {
      delayedStartedResolve?.()
      await delayedGate
      await route
        .fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'Cache-Control': 'no-store' },
          body: JSON.stringify({ sampled_at: new Date().toISOString(), active: 7, fresh_for_ms: 10_800_000, scope: 'snapshot' }),
        })
        .catch(() => {})
      return
    }
    if (mode === 'stale-error') {
      staleErrorStartedResolve?.()
      await staleErrorGate
      await route
        .fulfill({
          status: 500,
          contentType: 'application/json',
          body: 'null',
        })
        .catch(() => {})
      return
    }
    if (mode === 'fresh-after-race') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' },
        body: JSON.stringify({ sampled_at: new Date().toISOString(), active: 4, fresh_for_ms: 10_800_000, scope: 'snapshot' }),
      })
      return
    }
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'Cache-Control': 'no-store' },
      body: JSON.stringify({ sampled_at: new Date().toISOString(), active: 2, fresh_for_ms: 10_800_000, scope: 'snapshot' }),
    })
  })

  try {
    await open(page, '/tr', 1280)
    const runningRow = page.locator('section[aria-labelledby="usage-title"] li[data-metric="running"]')
    await expect(runningRow).toBeVisible()
    await expect(runningRow).toHaveAttribute('data-active-agents', '3')

    // Start an in-flight request, then go offline before it resolves
    mode = 'delay'
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await delayedStarted

    await page.context().setOffline(true)
    await expect(runningRow).toContainText('Ölçüm yok')
    await expect(runningRow).not.toHaveAttribute('data-active-agents')
    await expect.poll(() => abortedRequests).toBeGreaterThanOrEqual(1)

    // Release the delayed response while still offline; row must remain hidden
    releaseDelayed?.()
    await page.waitForTimeout(250)
    await expect(runningRow).toContainText('Ölçüm yok')
    await expect(runningRow).not.toHaveAttribute('data-active-agents')

    // Going back online fetches a fresh sample and shows the row again
    mode = 'online'
    await page.context().setOffline(false)
    await expect(runningRow).toBeVisible()
    await expect(runningRow).toHaveAttribute('data-active-agents', '2')
    await expect(runningRow).toContainText('2')
    await expect(runningRow).toContainText('Çalışan ajan (saatlik)')

    // A superseded in-flight request that later errors must not wipe newer valid data
    mode = 'stale-error'
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await staleErrorStarted

    mode = 'fresh-after-race'
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(runningRow).toHaveAttribute('data-active-agents', '4')

    releaseStaleError?.()
    await page.waitForTimeout(250)
    await expect(runningRow).toBeVisible()
    await expect(runningRow).toHaveAttribute('data-active-agents', '4')
  } finally {
    releaseDelayed?.()
    releaseStaleError?.()
    await page.context().setOffline(false)
  }
})

test('reduced motion disables hover/focus transforms and shine pseudo-animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/tr', 1280)

  const projectRow = page.locator('a[data-home-project="galata-finance"]').first()
  await projectRow.hover()
  const rowArrowTransform = await projectRow
    .locator('span[aria-hidden="true"]')
    .evaluate((el) => getComputedStyle(el).transform)
  expect(rowArrowTransform).toBe('none')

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
  await expect(page.locator('#mobile-menu a').first()).toHaveText(/Home|Ana sayfa/)
  await page.keyboard.press('Escape')
  await expect(page.locator('#mobile-menu')).toBeHidden()
  await expect(toggle).toBeFocused()
})

test('about and metadata use Senior Software Engineer | Applied AI & Agentic Systems and omit unfinished products', async ({ page }) => {
  const approvedTitle = 'Senior Software Engineer | Applied AI & Agentic Systems'
  for (const path of ['/', '/tr', '/cv', '/tr/cv', '/about', '/tr/about', '/projects', '/tr/projects']) {
    await page.goto(path)
    const desc = await page.locator('meta[name="description"]').getAttribute('content')
    expect(desc || '').not.toMatch(/agentic engineer/i)
    if (path === '/' || path === '/tr' || path === '/cv' || path === '/tr/cv') {
      expect(desc || '').toContain(approvedTitle)
    }
  }

  await page.goto('/')
  await expect(page).toHaveTitle(`Arda İpek · ${approvedTitle}`)
  await expect(page.getByText(approvedTitle).first()).toBeVisible()

  await page.goto('/cv')
  await expect(page.getByText(approvedTitle).first()).toBeVisible()
  await expect(page.getByText(summary.en, { exact: true })).toBeVisible()

  await page.goto('/about')
  await expect(page.getByText(approvedTitle)).toBeVisible()
  await expect(page.getByText(/agentic engineer/i)).toHaveCount(0)
  await expect(page.getByText(/Senior Software Developer at Prisync from June 2023 to September 2026/)).toBeVisible()
  await expect(page.getByText(/Shopthread|Place Timer|Shiploud/)).toHaveCount(0)
  await expect(page.getByText(/Outside of work/)).toHaveCount(0)

  await page.goto('/tr/about')
  await expect(page.getByText(approvedTitle)).toBeVisible()
  await expect(page.getByText(/agentic engineer/i)).toHaveCount(0)
  await expect(page.getByText(/Haz 2023 – Eyl 2026/).first()).toBeVisible()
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
    expect(body.toString('latin1').match(/\/Type\s*\/Page\b/g)).toHaveLength(1)
  }
})

test('unavailable agent reading keeps label and cursor without a fake zero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/api/active-agents', route => route.fulfill({ json: null }))
  await open(page, '/', 1280)
  const row = page.locator('li[data-metric="running"]')
  await expect(row).toContainText('Unavailable', { timeout: 3000 })
  await expect(row).not.toHaveAttribute('data-active-agents')
  await expect(row.locator('[aria-hidden="true"]').last()).toHaveCSS('animation-name', 'none')
})

test('desktop Home and both CV downloads', async ({ page }) => {
  await open(page, '/cv', 1280)
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('href', '/')
  for (const locale of ['tr', 'en']) {
    const filename = `arda-ipek-${locale}.pdf`
    const downloading = page.waitForEvent('download')
    await page.locator(`a[download][href="/cv/${filename}"]`).click()
    const download = await downloading
    expect(download.suggestedFilename()).toBe(filename)
    expect(await download.failure()).toBeNull()
  }
})
