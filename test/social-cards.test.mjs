import assert from 'node:assert/strict'
import { register } from 'node:module'
import { test } from 'node:test'

register(new URL('./ts-extension-loader.mjs', import.meta.url))

const metadata = await import(new URL('../src/i18n/metadata.ts', import.meta.url).href)
const titles = await import(new URL('../src/lib/social-card-title.ts', import.meta.url).href)
const card = await import(new URL('../src/lib/social-card.ts', import.meta.url).href)
const { locales } = await import(new URL('../src/i18n/config.ts', import.meta.url).href)
const { person } = await import(new URL('../src/lib/career.ts', import.meta.url).href)
const { caseSlugs } = await import(new URL('../src/lib/cases.ts', import.meta.url).href)
const { detailSlugs } = await import(new URL('../src/lib/projects.ts', import.meta.url).href)

// Longest title in the public RSS feed (ardaipek.net/rss.xml).
const LONGEST_POST_TITLE = 'İki Kuyruk: BullMQ ve RabbitMQ Aynı Projede Ne İşe Yarıyor'

/** Every public page that has a share image, as path segments. */
const staticPaths = [
  [],
  ['about'],
  ['cv'],
  ['projects'],
  ['projects', 'peron'],
  ['projects', 'kvitto'],
  ...detailSlugs.map((slug) => ['projects', slug]),
  ...caseSlugs.map((slug) => ['cases', slug]),
  ['writing'],
  ['investing'],
  ['bookshelf'],
  ['resources'],
  ['photos'],
]

function pngSize(buffer) {
  assert.deepEqual([...buffer.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'PNG signature')
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

test('pageMetadata gives each page its own share image, alt text and large Twitter card', () => {
  const en = metadata.pageMetadata('en', '/projects/peron', { title: 'Peron', description: 'd' })
  assert.equal(en.openGraph.images[0].url, '/og/projects/peron')
  assert.equal(en.openGraph.images[0].width, 1200)
  assert.equal(en.openGraph.images[0].height, 630)
  assert.equal(en.openGraph.images[0].alt, 'Peron')
  assert.equal(en.openGraph.siteName, 'Arda Ipek')
  assert.equal(en.twitter.card, 'summary_large_image')
  assert.equal(en.twitter.title, 'Peron')
  assert.deepEqual(en.twitter.images, [{ url: '/og/projects/peron', alt: 'Peron' }])

  const tr = metadata.pageMetadata('tr', '/', { title: 'Hakkımda', description: 'd' })
  assert.equal(tr.openGraph.images[0].url, '/tr/og')
  assert.equal(tr.twitter.title, 'Hakkımda')
})

test('every public page has a card title in every locale, and unknown paths have none', () => {
  for (const locale of locales) {
    for (const segments of staticPaths) {
      const title = titles.staticCardTitle(locale, segments)
      assert.ok(title && title.trim().length > 0, `${locale} /${segments.join('/')} has a title`)
    }
  }
  assert.equal(titles.staticCardTitle('en', ['nope']), null)
  assert.equal(titles.staticCardTitle('en', ['projects', 'nope']), null)
  assert.equal(titles.staticCardTitle('en', ['cases', 'nope']), null)
})

test('card titles follow the page title of each language', () => {
  assert.equal(titles.staticCardTitle('en', ['about']), 'About')
  assert.equal(titles.staticCardTitle('tr', ['about']), 'Hakkımda')
  assert.equal(titles.staticCardTitle('en', ['writing']), 'Writing')
  assert.equal(titles.staticCardTitle('tr', ['writing']), 'Yazılar')
  assert.equal(titles.staticCardTitle('en', ['projects', 'peron']), 'Peron')
  assert.equal(titles.staticCardTitle('en', ['projects', 'kvitto']), 'Kvitto')
  assert.equal(titles.staticCardTitle('tr', ['projects', 'kvitto']), 'Kvitto')
})

test('card text is shortened only past 100 characters, at a word boundary', () => {
  assert.equal(card.cardTitle(LONGEST_POST_TITLE), LONGEST_POST_TITLE)
  const long = card.cardTitle('Kelime '.repeat(60))
  assert.ok(long.length <= 100 && long.endsWith('…'), long)
  assert.ok(!long.includes('  '))
})

test('card text is cut by characters, so an emoji is never split into a lone surrogate', () => {
  // Past 100 characters, with a cut that would land on the high half of an emoji if counted in UTF-16 units.
  const out = card.cardTitle('a'.repeat(49) + ' ' + '😀'.repeat(30) + ' tail and more words to pass the limit')
  assert.doesNotMatch(out, /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/, out)
  assert.ok(Array.from(out).length <= 100, out)
  assert.ok(out.endsWith('…'), out)
})

test('a real long Turkish word is kept whole and the headline shrinks to fit it', () => {
  const word = 'gerçekleştirilmesi'
  assert.equal(card.cardTitle(word), word)
  assert.ok(card.cardTitleSize(word) >= 60)
  assert.ok(card.cardTitleSize(word) <= 96)
})

test('a word too wide even at 60px is cut with an ellipsis, and the headline stays at 60px or more', () => {
  const word = card.cardTitle('x'.repeat(200))
  assert.equal(word.endsWith('…'), true)
  assert.ok(word.length < 60, word)
  assert.ok(card.cardTitleSize(word) >= 60)
  assert.ok(card.cardTitleSize('W'.repeat(40)) >= 60)
  assert.ok(card.cardTitleSize(LONGEST_POST_TITLE) >= 60)
  assert.equal(card.cardTitleSize(LONGEST_POST_TITLE), 68)
})

test('share image renders as a 1200x630 PNG, including Turkish glyphs and very long titles', async () => {
  for (const title of [LONGEST_POST_TITLE, 'Galata Finance', 'ığüşöç İĞÜŞÖÇ', 'I'.repeat(300), 'W'.repeat(60)]) {
    const response = card.renderSocialCard(title)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'image/png')
    const buffer = Buffer.from(await response.arrayBuffer())
    assert.deepEqual(pngSize(buffer), { width: 1200, height: 630 })
  }
})

const { createTextMeasurer } = await import(new URL('../src/lib/social-card-metrics.ts', import.meta.url).href)
const { readFileSync, readdirSync } = await import('node:fs')
const { postCardResponse } = await import(new URL('../src/lib/social-card-response.ts', import.meta.url).href)

test('post share image: a post in the list renders a cacheable PNG, with one list read and no per-slug lookup', async () => {
  const calls = []
  const listed = async (...args) => {
    calls.push(args)
    return [{ slug: 'note-01', title: LONGEST_POST_TITLE }]
  }
  const found = await postCardResponse('note-01', listed)
  assert.equal(found.status, 200)
  assert.equal(found.headers.get('content-type'), 'image/png')
  assert.match(found.headers.get('cache-control'), /s-maxage=\d+/)
  assert.equal(calls.length, 1)
  assert.deepEqual(calls[0], [], 'the list is loaded without a slug, so no per-slug source is queried')
})

test('post share image: an unknown slug is 404 no-store, found from the list without a second source query', async () => {
  const calls = []
  const listed = async () => {
    calls.push(1)
    return [{ slug: 'note-01', title: LONGEST_POST_TITLE }]
  }
  const missing = await postCardResponse('made-up-slug', listed)
  assert.equal(missing.status, 404)
  assert.match(missing.headers.get('cache-control'), /no-store/)
  assert.equal(calls.length, 1)
})

test('post share image: an empty list is 503 no-store, never a 404, because no source was readable', async () => {
  const empty = await postCardResponse('note-01', async () => [])
  assert.equal(empty.status, 503)
  assert.match(empty.headers.get('cache-control'), /no-store/)
})

test('post share image: a failed list read is 503 with no-store, never a cached 404', async () => {
  const failed = await postCardResponse('note-01', async () => {
    throw new Error('notion 503')
  })
  assert.equal(failed.status, 503)
  assert.match(failed.headers.get('cache-control'), /no-store/)
})

test('post share image route reads the cached writing list, not a per-slug lookup', () => {
  const route = readFileSync(new URL('../src/app/[locale]/og/writing/[slug]/route.ts', import.meta.url), 'utf8')
  assert.match(route, /postCardResponse\(slug,\s*getAllPosts\)/)
  assert.doesNotMatch(route, /getPostBySlug/)
})

/** Reads the name table of a TrueType file: nameID -> string, one entry per platform. */
function readNameTable(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const tables = view.getUint16(4)
  let nameOffset = -1
  for (let i = 0; i < tables; i += 1) {
    const record = 12 + i * 16
    const tag = String.fromCharCode(...bytes.subarray(record, record + 4))
    if (tag === 'name') nameOffset = view.getUint32(record + 8)
  }
  assert.notEqual(nameOffset, -1, 'font has a name table')
  const count = view.getUint16(nameOffset + 2)
  const storage = nameOffset + view.getUint16(nameOffset + 4)
  const names = []
  for (let i = 0; i < count; i += 1) {
    const r = nameOffset + 6 + i * 12
    const platform = view.getUint16(r)
    const length = view.getUint16(r + 8)
    const start = storage + view.getUint16(r + 10)
    const raw = bytes.subarray(start, start + length)
    const text = platform === 3
      ? Buffer.from(raw).swap16().toString('utf16le')
      : Buffer.from(raw).toString('latin1')
    names.push({ id: view.getUint16(r + 6), text })
  }
  return names
}

test('card font files carry no OFL Reserved Font Name, except in copyright and license records', () => {
  const dir = new URL('../src/app/fonts/og/', import.meta.url)
  const files = readdirSync(dir).filter((file) => file.endsWith('.ttf')).sort()
  assert.deepEqual(files, ['ArdaipekCard-450.ttf', 'ArdaipekCard-650.ttf'])
  for (const file of files) {
    const names = readNameTable(readFileSync(new URL(file, dir)))
    const family = names.filter((entry) => entry.id === 1 && entry.text === 'Ardaipek Card')
    assert.ok(family.length > 0, `${file} is named Ardaipek Card`)
    for (const entry of names) {
      if ([0, 13, 14].includes(entry.id)) continue
      assert.doesNotMatch(entry.text, /aspekta/i, `${file} name ${entry.id}`)
    }
  }
})

test('card code and config do not use the reserved font name', () => {
  for (const file of ['../src/lib/social-card.ts', '../src/lib/social-card-metrics.ts', '../next.config.ts']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8')
    assert.doesNotMatch(source, /aspekta/i, file)
  }
})

test('font metrics read from the headline TTF match the font advance widths', () => {
  const bytes = readFileSync(new URL('../src/app/fonts/og/ArdaipekCard-650.ttf', import.meta.url))
  const font = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
  const measure = createTextMeasurer(font)
  // Values from fontTools: hmtx advance sums / unitsPerEm.
  assert.ok(Math.abs(measure.emWidth('gerçekleştirilmesi') - 8.556) < 0.001)
  assert.ok(Math.abs(measure.emWidth('W') - 1.003) < 0.001)
  assert.ok(Math.abs(measure.emWidth('MMMM') - 3.58) < 0.001)
})

test('home card shows the job title only; the name is not repeated on the card', () => {
  for (const locale of locales) {
    const title = titles.staticCardTitle(locale, [])
    assert.equal(title, person.title)
    assert.ok(!title.includes(person.name))
  }
})
