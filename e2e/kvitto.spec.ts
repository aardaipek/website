import { expect, test } from '@playwright/test'
import { kvittoTool } from '../src/lib/kvitto-tool'
import { darkShot, noOverflow, open, proof, settleImages, shot } from './proof'

const widths = [360, 390, 728, 1280]

test('canonical Kvitto and home URLs: unprefixed English 200, /en 308, /tr 200', async ({ request }) => {
  for (const path of ['/', '/projects', '/projects/kvitto']) {
    const ok = await request.get(path)
    expect(ok.status(), path).toBe(200)
    const prefixed = await request.get(`/en${path === '/' ? '' : path}`, { maxRedirects: 0 })
    expect(prefixed.status(), `/en${path}`).toBe(308)
    const location = prefixed.headers()['location']
    expect(location, prefixed.url()).toBeTruthy()
    expect(new URL(location, prefixed.url()).pathname).toBe(path)
  }
  for (const path of ['/tr', '/tr/projects', '/tr/projects/kvitto']) {
    expect((await request.get(path)).status(), path).toBe(200)
  }
})

for (const view of [
  { path: '/', prefix: '', projectsHref: '/projects/kvitto' },
  { path: '/tr', prefix: '/tr', projectsHref: '/tr/projects/kvitto' },
]) {
  test(`${view.path} Open source sits above Peron and GitHub opens in a new tab`, async ({ page }) => {
    await open(page, view.path, 1280)
    const source = page.locator('section[aria-labelledby="source-title"]')
    const tool = page.locator('section[aria-labelledby="tool-title"]')
    await expect(source.getByRole('link', { name: /Open source/ })).toBeVisible()
    await expect(page.locator('a[data-home-project="kvitto"]')).toContainText('Open source')
    const link = source.locator('a')
    await expect(link).toHaveAttribute('href', kvittoTool.repo)
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', /noopener/)
    await expect(link).toHaveAttribute('rel', /noreferrer/)
    await expect(link).toHaveCSS('color', 'rgb(28, 25, 23)')
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44)
    const sourceBox = await source.boundingBox()
    const toolBox = await tool.boundingBox()
    expect(sourceBox!.y + sourceBox!.height).toBeLessThanOrEqual(toolBox!.y + 1)
    await expect(page.locator('a[href*="127.0.0.1"]')).toHaveCount(0)
    await expect(page.locator('a[data-product]')).toHaveCount(2)
  })
}

test('Kvitto detail is Peron-shaped, not a launch template, with README limits and GitHub only', async ({ page }) => {
  for (const view of [
    { path: '/projects/kvitto', back: '← Projects', copy: kvittoTool.copy.en },
    { path: '/tr/projects/kvitto', back: '← Projeler', copy: kvittoTool.copy.tr },
  ]) {
    const response = await open(page, view.path, 1280)
    expect(response?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1, name: 'Kvitto', exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: view.back })).toHaveAttribute(
      'href',
      view.path.startsWith('/tr') ? '/tr/projects' : '/projects',
    )
    await expect(page.locator('article').getByText('Beta', { exact: true })).toHaveCount(0)
    await expect(page.getByText(/Solo, agentic|App Store|coming soon|127\.0\.0\.1/)).toHaveCount(0)
    await expect(page.locator('article a[href*="token"]')).toHaveCount(0)
    await expect(page.locator('article li')).toHaveText([...view.copy.limits])
    await expect(page.getByText(view.copy.exampleCaption, { exact: true })).toBeVisible()
    await expect(page.getByText(view.copy.numbers)).toBeVisible()
    expect(await page.locator('pre code').textContent()).toBe(kvittoTool.example)
    await expect(page.locator('article header p')).toHaveCSS('margin-top', '20px')
    await expect(page.locator('pre')).toContainText('This estimate uses the session log')
    await expect(page.locator('pre')).toContainText('$0.76')
    await expect(page.locator('pre')).toContainText('400,820 tokens')
    await expect(page.locator('pre')).toContainText('$0.49')
    await expect(page.locator('pre')).toContainText('$0.21')
    await expect(page.locator('pre')).toContainText('$0.06')
    await expect(page.locator('pre')).not.toContainText('$0.00')
    const github = page.locator(`article a[href="${kvittoTool.repo}"]`)
    await expect(github).toContainText('Open source')
    await expect(github).toHaveAttribute('rel', /noopener/)
    await expect(github).toHaveAttribute('target', '_blank')
    const hrefs = await page.locator('article a').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')))
    expect(hrefs).toEqual([view.path.startsWith('/tr') ? '/tr/projects' : '/projects', kvittoTool.repo])
  }
})

test('OG cards exist for canonical Kvitto paths', async ({ request }) => {
  expect((await request.get('/og/projects/kvitto')).status()).toBe(200)
  expect((await request.get('/tr/og/projects/kvitto')).status()).toBe(200)
})

for (const locale of [
  { path: '/projects/kvitto', name: 'kvitto-en' },
  { path: '/tr/projects/kvitto', name: 'kvitto-tr' },
]) {
  for (const width of widths) {
    test(`${locale.name} ${width} fits without horizontal scroll`, async ({ page }) => {
      await open(page, locale.path, width)
      await noOverflow(page)
      await shot(page, `${locale.name}-${width}`)
      await darkShot(page, `${locale.name}-${width}-dark`)
    })
  }
}

test('Kvitto hard states: 200% zoom, reduced motion, keyboard, long unbreakable text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, '/tr/projects/kvitto', 1280)
  await settleImages(page)
  await noOverflow(page)
  const back = page.locator('article a').first()
  const github = page.locator(`article a[href="${kvittoTool.repo}"]`)
  await back.focus()
  await expect(back).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(github).toBeFocused()

  await open(page, '/tr', 360)
  await noOverflow(page)
  await page.evaluate(() => {
    const note = document.querySelector('#source-title')?.closest('section')?.querySelector('p')
    if (note) note.textContent = 'İ'.repeat(80) + ' اختبار 🧾 ' + 'https://github.com/aardaipek/kvitto'.repeat(2)
  })
  await noOverflow(page)
  await page.screenshot({ path: `${proof}/kvitto-worst-home-tr-360.png`, fullPage: true })

  for (const locale of ['en', 'tr']) {
    await open(page, locale === 'en' ? '/projects/kvitto' : '/tr/projects/kvitto', 1280)
    await page.evaluate(() => {
      document.documentElement.style.zoom = '2'
    })
    await shot(page, `kvitto-${locale}-1280-zoom200`)
  }
})

test('literal Open source appears on both project indexes', async ({ page }) => {
  for (const path of ['/projects', '/tr/projects']) {
    await open(page, path, 1280)
    await expect(page.locator(`a[href$="/projects/kvitto"]`)).toContainText('Open source')
  }
})

test('CLI receipt wraps at 360/390 without hidden clipping; Source is ink; GitHub is accent; 44px target', async ({
  page,
}) => {
  for (const view of [{ path: '/projects/kvitto' }, { path: '/tr/projects/kvitto' }]) {
    for (const width of [360, 390]) {
      await open(page, view.path, width)
      await noOverflow(page)
      await page.evaluate(() => document.fonts.ready)
      for (const selector of ['article pre', 'article pre code']) {
        const receipt = await page.locator(selector).evaluate((el) => {
          const style = getComputedStyle(el)
          return {
            overflowX: style.overflowX,
            whiteSpace: style.whiteSpace,
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth,
          }
        })
        console.log(view.path, width, selector, receipt)
        expect(receipt.whiteSpace).toBe('pre-wrap')
        expect(['hidden', 'clip']).not.toContain(receipt.overflowX)
        expect(receipt.clientWidth).toBeGreaterThan(0)
        expect(receipt.scrollWidth).toBeLessThanOrEqual(receipt.clientWidth)
      }
      const github = page.locator(`article a[href="${kvittoTool.repo}"]`)
      const githubPaint = await github.evaluate((el) => {
        const host = el.closest('article')!
        const probe = document.createElement('span')
        probe.style.color = 'var(--accent)'
        host.appendChild(probe)
        const accent = getComputedStyle(probe).color
        probe.remove()
        const box = el.getBoundingClientRect()
        probe.style.color = 'var(--ink)'
        host.appendChild(probe)
        const ink = getComputedStyle(probe).color
        probe.remove()
        const heading = getComputedStyle(el.closest('section')!.querySelector('h2')!).color
        return { color: getComputedStyle(el).color, accent, height: box.height, heading, ink }
      })
      console.log(view.path, width, githubPaint)
      expect(githubPaint.heading).toBe(githubPaint.ink)
      expect(githubPaint.color).toBe(githubPaint.accent)
      expect(githubPaint.height).toBeGreaterThanOrEqual(44)
      await page.screenshot({
        path: `${proof}/kvitto-cli-${view.path === '/projects/kvitto' ? 'en' : 'tr'}-${width}.png`,
        fullPage: true,
      })
    }
  }

  await open(page, '/', 1280)
  const sourcePaint = await page.locator('#source-title').evaluate((el) => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--ink)'
    el.appendChild(probe)
    const ink = getComputedStyle(probe).color
    probe.remove()
    const link = el.querySelector('a')
    const box = link?.getBoundingClientRect()
    return {
      color: getComputedStyle(el).color,
      ink,
      minHeight: link ? getComputedStyle(link).minHeight : '',
      height: box?.height ?? 0,
    }
  })
  expect(sourcePaint.color).toBe(sourcePaint.ink)
  expect(sourcePaint.minHeight).toBe('44px')
  expect(sourcePaint.height).toBeGreaterThanOrEqual(44)
})

test('missing Kvitto icon keeps the homepage row readable (K7)', async ({ page }) => {
  await page.route((url) => url.href.includes('kvitto-icon'), (route) => route.fulfill({ status: 404 }))
  for (const view of [
    { path: '/', name: 'kvitto-icon-404-en-390' },
    { path: '/tr', name: 'kvitto-icon-404-tr-390' },
  ]) {
    const missing = page.waitForResponse((res) => res.url().includes('kvitto-icon') && res.status() === 404)
    await open(page, view.path, 390)
    const row = page.locator('a[data-home-project="kvitto"]')
    await row.evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await missing
    await expect(row.locator('img')).toHaveAttribute('alt', '')
    await expect(row).toHaveAttribute('href', view.path === '/' ? '/projects/kvitto' : '/tr/projects/kvitto')
    await expect(row).toContainText('Kvitto')
    await expect(row).toContainText('Open source')
    await expect(row.locator('small')).toBeVisible()
    await noOverflow(page)
    await page.screenshot({ path: `${proof}/${view.name}.png`, fullPage: true })
  }
})
