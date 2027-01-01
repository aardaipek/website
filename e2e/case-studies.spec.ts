import { expect, test, type Page } from '@playwright/test'

type CasePage = {
  url: string
  lang: 'en' | 'tr'
  title: string
  description: string
  sections: number
}

const pages: CasePage[] = [
  {
    url: '/cases/galata-finance',
    lang: 'en',
    title: 'Galata Finance: write permissions and undo in an MCP server',
    description:
      'I built an MCP server that lets an AI assistant read and update financial records on behalf of a Galata Finance user.',
    sections: 8,
  },
  {
    url: '/tr/cases/galata-finance',
    lang: 'tr',
    title: 'Galata Finance: MCP sunucusunda yazma yetkisi ve geri alma',
    description:
      'Galata Finance için geliştirdiğim MCP sunucusu, bir AI asistanının kullanıcı adına finansal kayıtları okumasına ve değiştirmesine izin veriyor.',
    sections: 8,
  },
  {
    url: '/cases/receipts',
    lang: 'en',
    title: "Receipts: checking a model's quotes against the chat",
    description:
      'I built a check in Receipts that looks for each quote in the messages of the person the model attributed it to.',
    sections: 5,
  },
  {
    url: '/tr/cases/receipts',
    lang: 'tr',
    title: 'Receipts: model alıntılarını sohbete karşı kontrol etmek',
    description:
      'Receipts’te modelin alıntıladığı her cümleyi, o sözü söylediğini belirttiği kişinin mesajlarında arayan bir kontrol geliştirdim.',
    sections: 5,
  },
  {
    url: '/cases/shiploud',
    lang: 'en',
    title: 'Shiploud: choosing a script model for story channels',
    description: 'I connected scriptwriting, speech synthesis and video generation in Shiploud.',
    sections: 5,
  },
  {
    url: '/tr/cases/shiploud',
    lang: 'tr',
    title: 'Shiploud: hikâye kanalları için senaryo modeli seçimi',
    description: 'Shiploud’da senaryo, seslendirme ve video üretimini tek akışta birleştirdim.',
    sections: 5,
  },
]

async function noHorizontalOverflow(page: Page) {
  const extra = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(extra).toBeLessThanOrEqual(1)
}

for (const item of pages) {
  test(`${item.url} renders the approved title, metadata and structure`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const response = await page.goto(item.url)
    expect(response?.status()).toBe(200)

    await expect(page.locator('html')).toHaveAttribute('lang', item.lang)
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText(item.title)
    await expect(page.locator('article h2')).toHaveCount(item.sections)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', item.description)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new RegExp(`${item.url.replace(/\//g, '\\/')}$`),
    )

    // Both language alternates and x-default must be declared for the same case.
    const alternates = page.locator('link[rel="alternate"][hreflang]')
    await expect(alternates).toHaveCount(3)
    await expect(page.locator('link[rel="alternate"][hreflang="en-US"]')).toHaveAttribute(
      'href',
      /\/cases\/[a-z-]+$/,
    )
    await expect(page.locator('link[rel="alternate"][hreflang="tr-TR"]')).toHaveAttribute(
      'href',
      /\/tr\/cases\/[a-z-]+$/,
    )
  })

  test(`${item.url} has no horizontal overflow on phone and desktop`, async ({ page }) => {
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(item.url)
      await noHorizontalOverflow(page)
    }
  })
}

test('the language switch moves between the two versions of the same case', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/cases/receipts')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')

  await page.locator('a[hreflang="tr"]').first().click()
  await expect(page).toHaveURL(/\/tr\/cases\/receipts$/)
  await expect(page.locator('h1')).toHaveText('Receipts: model alıntılarını sohbete karşı kontrol etmek')
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr')

  await page.locator('a[hreflang="en"]').first().click()
  await expect(page).toHaveURL(/\/cases\/receipts$/)
  await expect(page.locator('h1')).toHaveText("Receipts: checking a model's quotes against the chat")
})

test('the Shiploud comparison table is a labelled, focusable region that does not clip on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/cases/shiploud')

  const region = page.getByRole('region', { name: 'Model comparison' })
  await expect(region).toHaveAttribute('tabindex', '0')
  await expect(region.locator('thead th')).toHaveText([
    'Model',
    'Channels that met the length target (of 3)',
    'Average score',
  ])
  await expect(region.locator('tbody tr')).toHaveCount(4)
  await expect(region.getByRole('rowheader', { name: 'Gemini 3.8 Flash' })).toBeVisible()

  // The table fits the phone width, so the region never needs to scroll sideways.
  const overflow = await region.evaluate((node) => node.scrollWidth - node.clientWidth)
  expect(overflow).toBeLessThanOrEqual(1)

  await region.focus()
  await expect(region).toBeFocused()
})

test('the Turkish comparison table keeps its Turkish label and approved values', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/tr/cases/shiploud')
  const region = page.getByRole('region', { name: 'Model karşılaştırması' })
  await expect(region.locator('tbody tr')).toHaveCount(4)
  await expect(region.locator('tbody tr').nth(0)).toContainText('18,0')
  await expect(region.locator('tbody tr').nth(3)).toContainText('15,3')
})

test('the CV links to all three case studies in the matching language', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })

  await page.goto('/cv')
  await expect(page.getByRole('link', { name: 'Read the Galata Finance case study' })).toHaveAttribute(
    'href',
    '/cases/galata-finance',
  )
  await expect(page.getByRole('link', { name: 'Read the Receipts case study' })).toHaveAttribute(
    'href',
    '/cases/receipts',
  )
  await expect(page.getByRole('link', { name: 'Read the Shiploud case study' })).toHaveAttribute(
    'href',
    '/cases/shiploud',
  )

  await page.goto('/tr/cv')
  await expect(page.getByRole('link', { name: 'Galata Finance vaka çalışmasını oku' })).toHaveAttribute(
    'href',
    '/tr/cases/galata-finance',
  )
  await expect(page.getByRole('link', { name: 'Receipts vaka çalışmasını oku' })).toHaveAttribute(
    'href',
    '/tr/cases/receipts',
  )
  await expect(page.getByRole('link', { name: 'Shiploud vaka çalışmasını oku' })).toHaveAttribute(
    'href',
    '/tr/cases/shiploud',
  )

  await page.getByRole('link', { name: 'Shiploud vaka çalışmasını oku' }).click()
  await expect(page).toHaveURL(/\/tr\/cases\/shiploud$/)
  await expect(page.locator('h1')).toHaveText('Shiploud: hikâye kanalları için senaryo modeli seçimi')
})

test('the sitemap lists public pages and case studies in both languages', async ({ request }) => {
  const response = await request.get('/sitemap.xml')
  expect(response.status()).toBe(200)
  const xml = await response.text()
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
  const paths = [
    '/', '/about', '/bookshelf', '/cv', '/investing', '/projects', '/resources', '/writing',
    '/projects/galata-finance', '/projects/receipts', '/projects/peron', '/projects/kvitto',
    '/cases/agent-orchestration', '/cases/galata-finance', '/cases/receipts', '/cases/shiploud',
  ]
  const expected = paths.flatMap((path) => [
    `https://ardaipek.net${path}`,
    `https://ardaipek.net/tr${path === '/' ? '' : path}`,
  ])
  expect(locs.sort()).toEqual(expected.sort())
  const robots = await request.get('/robots.txt')
  expect(await robots.text()).toContain('Sitemap: https://ardaipek.net/sitemap.xml')
})

test('an unknown case slug returns 404', async ({ request }) => {
  const response = await request.get('/cases/does-not-exist')
  expect(response.status()).toBe(404)
})
