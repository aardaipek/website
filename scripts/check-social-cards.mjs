// Checks the share tags of every public page on a running server (`npm run start`) and the image each one points to.
// Usage: node scripts/check-social-cards.mjs [http://localhost:3000] [extra/path ...]
// Exit 0 when every page passes, 1 otherwise. Writing posts come from Notion, so pass them as extra paths.

const base = process.argv[2] ?? 'http://localhost:3000'
const extra = process.argv.slice(3)

const pages = [
  '/',
  '/about',
  '/cv',
  '/projects',
  '/projects/peron',
  '/projects/galata-finance',
  '/projects/receipts',
  '/cases/agent-orchestration',
  '/cases/galata-finance',
  '/cases/receipts',
  '/cases/shiploud',
  '/writing',
  '/investing',
  '/photos',
  '/bookshelf',
  '/resources',
  ...extra,
]
const prefixes = ['', '/tr']
const SITE = 'Arda Ipek'
// The Photos page has no description in the dictionary, and no text is invented for it.
const NO_DESCRIPTION = /\/(tr\/)?photos$/

function decode(value) {
  return value
    .replaceAll('&amp;', '&')
    .replaceAll('&quot;', '"')
    .replaceAll('&#x27;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
}

function meta(html, key) {
  const match = html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))
  return match ? decode(match[1]) : null
}

async function checkPage(path) {
  const failures = []
  const response = await fetch(`${base}${path}`, { redirect: 'manual' })
  if (response.status !== 200) return [`HTTP ${response.status}`]
  const html = await response.text()

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]
  const ogTitle = meta(html, 'og:title')
  const ogImage = meta(html, 'og:image')
  const expect = (ok, message) => ok || failures.push(message)

  expect(ogTitle && ogTitle !== SITE, 'og:title missing or site name')
  const described = !NO_DESCRIPTION.test(path)
  expect(!described || meta(html, 'og:description'), 'og:description missing')
  expect(meta(html, 'og:site_name') === SITE, 'og:site_name')
  expect(meta(html, 'og:image:width') === '1200', 'og:image:width')
  expect(meta(html, 'og:image:height') === '630', 'og:image:height')
  expect(meta(html, 'og:image:alt'), 'og:image:alt missing')
  expect(ogImage, 'og:image missing')
  expect(meta(html, 'twitter:card') === 'summary_large_image', 'twitter:card')
  expect(meta(html, 'twitter:title') && meta(html, 'twitter:title') !== SITE, 'twitter:title is the site name')
  expect(!described || meta(html, 'twitter:description'), 'twitter:description missing')
  expect(meta(html, 'twitter:image') === ogImage, 'twitter:image differs from og:image')
  expect(title, '<title> missing')

  if (ogImage) {
    const image = await fetch(ogImage.replace(/^https?:\/\/[^/]+/, base))
    expect(image.status === 200, `image HTTP ${image.status}`)
    expect(image.headers.get('content-type') === 'image/png', `image type ${image.headers.get('content-type')}`)
    const bytes = Buffer.from(await image.arrayBuffer())
    const isPng = bytes.length > 24 && bytes.readUInt32BE(0) === 0x89504e47
    expect(isPng && bytes.readUInt32BE(16) === 1200 && bytes.readUInt32BE(20) === 630, 'image is not 1200x630 PNG')
  }
  return failures
}

let failed = 0
for (const prefix of prefixes) {
  for (const page of pages) {
    const path = page === '/' ? prefix || '/' : `${prefix}${page}`
    const failures = await checkPage(path)
    if (failures.length) failed += 1
    console.log(`${failures.length ? 'FAIL' : 'ok  '} ${path} ${failures.join('; ')}`.trimEnd())
  }
}
console.log(failed ? `${failed} page(s) failed` : 'all pages passed')
process.exit(failed ? 1 : 0)
