import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'

const parse = await import(new URL('../src/lib/public-writing-parse.ts', import.meta.url).href)
const activity = await import(new URL('../src/lib/agent-activity.ts', import.meta.url).href)
const projects = await import(new URL('../src/lib/projects.ts', import.meta.url).href)
const { html } = await import(new URL('../scripts/build-cv-pdf.mjs', import.meta.url).href)

const rss = `<?xml version="1.0"?>
<rss><channel>
<item>
  <title>AKSGY Q226 Rapor</title>
  <link>https://www.ardaipek.net/tr/writing/aksgy-q226-inceleme</link>
  <pubDate>Fri, 14 Aug 2026 00:00:00 GMT</pubDate>
  <description>Kısa özet</description>
</item>
<item>
  <title>Canonical English Note</title>
  <link>https://ardaipek.net/writing/canonical-en-note</link>
  <pubDate>Sat, 15 Aug 2026 00:00:00 GMT</pubDate>
  <description>Canonical EN path without locale prefix</description>
</item>
<item>
  <title>Prefixed English Note</title>
  <link>https://www.ardaipek.net/en/writing/prefixed-en-note</link>
  <pubDate>Sun, 16 Aug 2026 00:00:00 GMT</pubDate>
  <description>Legacy EN path with /en prefix</description>
</item>
<item>
  <title>Unsupported Locale</title>
  <link>https://www.ardaipek.net/de/writing/nope</link>
  <pubDate>Sun, 16 Aug 2026 00:00:00 GMT</pubDate>
  <description>no</description>
</item>
<item>
  <title>Dışarı</title>
  <link>https://evil.example/tr/writing/aksgy-q226-inceleme</link>
  <pubDate>Fri, 14 Aug 2026 00:00:00 GMT</pubDate>
  <description>no</description>
</item>
<item>
  <title>Dışarı Canonical</title>
  <link>https://evil.example/writing/canonical-en-note</link>
  <pubDate>Sat, 15 Aug 2026 00:00:00 GMT</pubDate>
  <description>no</description>
</item>
</channel></rss>`

test('public RSS accepts canonical /writing/slug alongside /en and /tr while keeping host boundary', () => {
  const items = parse.parseRss(rss)
  assert.equal(items.length, 3)
  assert.deepEqual(
    items.map((item) => ({ slug: item.slug, language: item.language })),
    [
      { slug: 'aksgy-q226-inceleme', language: 'tr' },
      { slug: 'canonical-en-note', language: 'en' },
      { slug: 'prefixed-en-note', language: 'en' },
    ],
  )
  assert.equal(
    parse.publicWritingArticleUrl({ slug: 'canonical-en-note', language: 'en' }),
    'https://www.ardaipek.net/writing/canonical-en-note',
  )
  assert.equal(
    parse.publicWritingArticleUrl({ slug: 'aksgy-q226-inceleme', language: 'tr' }),
    'https://www.ardaipek.net/tr/writing/aksgy-q226-inceleme',
  )
  assert.throws(() => parse.publicWritingArticleUrl({ slug: '../evil', language: 'en' }))
})

test('category normalization handles Investment/INVESTMENT and Turkish İ/ı without dotless-i bug', () => {
  for (const label of ['Investment', 'INVESTMENT', 'investment', 'Investing', 'Yatırım', 'YATIRIM', 'yatirim']) {
    assert.equal(parse.canonicalCategory(label), 'investment', `failed for ${label}`)
    assert.equal(parse.isInvestmentCategory(label), true, `isInvestment failed for ${label}`)
  }
  assert.equal(parse.isInvestmentCategory('engineering'), false)
  assert.equal(parse.canonicalCategory('MÜHENDİSLİK'), 'engineering')
  assert.equal(parse.canonicalCategory('KİŞİSEL'), 'personal')

  for (const label of ['Investment', 'INVESTMENT', 'Yatırım', 'yatırım']) {
    const htmlPage = `<article><span>${label}</span><div class="prose"><p>Test</p></div></article>`
    assert.equal(parse.extractCategory(htmlPage), 'investment', `extractCategory failed for ${label}`)
  }
})

test('extractProse scans original HTML so Turkish İ never shifts indices or leaves trailing <', () => {
  const proseInner = [
    '<h2>İNCELEME VE FİNANSAL İSTATİSTİKLER — İSTANBUL</h2>',
    '<p>İki şirket için İK ve İT giderleri incelendi. <div>İç içe İLAVE blok</div></p>',
    '<p>Son satır İLE biter.</p>',
  ].join('')
  const htmlDoc = `<article><div class="prose">${proseInner}</div><footer><p>Bülten</p></footer></article>`
  const extracted = parse.extractProse(htmlDoc)
  assert.equal(extracted, proseInner)
  assert.equal(extracted.endsWith('<'), false)
  const text = parse.htmlToSafeText(extracted)
  assert.equal(text.includes('<'), false)
  assert.match(text, /Son satır İLE biter\.$/)
})

test('article HTML parses financial tables into structured safe cells without raw HTML or scripts', () => {
  const htmlBody = `<article><time dateTime="2026-08-14"></time><span>Investment</span>
    <div class="prose"><script>alert(1)</script><h1>İnceleme Başlığı</h1>
    <p>Metin <a href="javascript:alert(1)">kötü</a> <a href="https://www.ardaipek.net/tr">site</a></p>
    <img src=x onerror=alert(1)>
    <table>
      <thead><tr><th>Milyon TL</th><th>H1 2026</th><th>Yıllık değişim</th></tr></thead>
      <tbody>
        <tr><td>Hasılat</td><td>2.677</td><td>+%4,0</td></tr>
        <tr><td>Net kâr</td><td>1.123</td><td><script>x()</script>+%13,5</td></tr>
      </tbody>
    </table>
    <p>اختبار 👩🏽‍💻 2026</p>
    </div></article>`
  assert.equal(parse.extractCategory(htmlBody), 'investment')
  const prose = parse.extractProse(htmlBody)
  const blocks = parse.htmlToSafeBlocks(prose)
  const table = blocks.find((b) => b.type === 'table')
  assert.ok(table, 'expected structured table block')
  assert.deepEqual(table.headers, ['Milyon TL', 'H1 2026', 'Yıllık değişim'])
  assert.deepEqual(table.rows, [
    ['Hasılat', '2.677', '+%4,0'],
    ['Net kâr', '1.123', '+%13,5'],
  ])
  const text = parse.htmlToSafeText(prose)
  assert.equal(text.includes('alert(1)'), false)
  assert.equal(text.includes('x()'), false)
  assert.equal(text.includes('<'), false)
  assert.match(text, /\[site\]\(https:\/\/www\.ardaipek\.net\/tr\)/)
  assert.match(text, /\| Hasılat \| 2\.677 \| \+%4,0 \|/)
  assert.match(text, /اختبار 👩🏽‍💻 2026/)
})

test('public writing stays off unless explicitly enabled without Notion or the interior suite', () => {
  assert.equal(parse.publicWritingEnabled({}), false)
  assert.equal(parse.publicWritingEnabled({ HIROO_PUBLIC_WRITING: '1', NOTION_TOKEN: 'x' }), false)
  assert.equal(parse.publicWritingEnabled({ HIROO_PUBLIC_WRITING: '1', HIROO_INTERIOR_TEST: '1' }), false)
  assert.equal(parse.publicWritingEnabled({ HIROO_PUBLIC_WRITING: '1', VERCEL: '1' }), false)
  assert.equal(parse.publicWritingEnabled({ HIROO_PUBLIC_WRITING: '1' }), true)
})

test('active agents enforce t3 scope, ISO timestamp, bounded int, fresh 0, and min(fresh_for_ms, 60000)', () => {
  const now = Date.parse('2026-12-16T12:00:00.000Z')
  const iso = (offsetMs) => new Date(now + offsetMs).toISOString()

  // Fresh positive count
  const ok = activity.parseActiveAgentsRow(
    { sampled_at: iso(-10_000), active: 3, fresh_for_ms: 60_000, scope: 't3' },
    now,
  )
  assert.deepEqual(ok, { sampled_at: iso(-10_000), active: 3, fresh_for_ms: 60_000, scope: 't3' })
  assert.equal(activity.activeRemainingMs(ok, now), 50_000)

  // Fresh 0 is separately valid
  const zero = activity.parseActiveAgentsRow(
    { sampled_at: iso(-5_000), active: 0, fresh_for_ms: 60_000, scope: 't3' },
    now,
  )
  assert.deepEqual(zero, { sampled_at: iso(-5_000), active: 0, fresh_for_ms: 60_000, scope: 't3' })

  // Clamped to min(fresh_for_ms, 60000): 120s fresh_for_ms still expires at 60s
  const clamped = activity.parseActiveAgentsRow(
    { sampled_at: iso(-60_000), active: 2, fresh_for_ms: 120_000, scope: 't3' },
    now,
  )
  assert.equal(clamped?.fresh_for_ms, 60_000)
  assert.equal(
    activity.parseActiveAgentsRow({ sampled_at: iso(-60_001), active: 2, fresh_for_ms: 120_000, scope: 't3' }, now),
    null,
  )

  // Shorter fresh_for_ms respected
  assert.equal(
    activity.parseActiveAgentsRow({ sampled_at: iso(-30_001), active: 1, fresh_for_ms: 30_000, scope: 't3' }, now),
    null,
  )

  // Future, wrong scope, invalid timestamp, non-integer, negative, out of bounds, missing -> null
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(1000), active: 1, fresh_for_ms: 60_000, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: 1, fresh_for_ms: 60_000, scope: 'claude' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: '2026-12-16', active: 1, fresh_for_ms: 60_000, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: 1.5, fresh_for_ms: 60_000, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: -1, fresh_for_ms: 60_000, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: 1001, fresh_for_ms: 60_000, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: null, fresh_for_ms: 60_000, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow(null, now), null)
})

test('public project list is only Galata Finance and Receipts with concise contributions', () => {
  for (const locale of ['en', 'tr']) {
    const items = projects.getProjects(locale)
    assert.deepEqual(
      items.map((project) => project.slug),
      ['galata-finance', 'receipts'],
    )
    for (const item of items) {
      assert.ok(item.contribution && item.contribution.length > 20)
    }
  }
  for (const hidden of ['shopthread', 'place-timer', 'shiploud', 'mulk', 'hiroo-studio', 'ardaipek-net']) {
    assert.equal(projects.getProject('tr', hidden), undefined)
  }
  assert.deepEqual(projects.detailSlugs, ['galata-finance', 'receipts'])
})

test('CV html is single-column ATS from shared source, EN Istanbul, no REST API claim, no phone/projects', () => {
  for (const locale of ['tr', 'en']) {
    const page = html(locale)
    assert.match(page, /Backend &amp; Applied AI Engineer|Backend & Applied AI Engineer/)
    assert.match(page, locale === 'tr' ? /Nisan 2026 – Bugün/ : /Apr 2026 – Present/)
    assert.match(page, locale === 'tr' ? /Nis 2023 – Ağu 2026/ : /Apr 2023 – Aug 2026/)
    assert.match(page, locale === 'tr' ? /İstanbul, UTC\+3/ : /Istanbul, UTC\+3/)
    assert.match(page, /C#\/\.NET/)
    assert.match(page, /AngularJS/)
    assert.match(page, /low-code/)
    assert.match(page, /125/)
    assert.match(page, /127/)
    assert.match(page, /LLM evaluation/)
    assert.doesNotMatch(page, /REST API|Shopthread|Seçili projeler|Selected projects|tel:/)
    assert.equal(page.includes('display:grid') || page.includes('column-count'), false)
  }
  const en = html('en')
  assert.equal(en.includes('İstanbul, UTC+3'), false)
  const tr = html('tr')
  assert.match(tr, /De Marke Labs<\/h2><p>Junior Software Developer<\/p><p>Nis 2019 – Eyl 2019<\/p>/)
  assert.doesNotMatch(tr, /De Marke[\s\S]{0,180}katkı|De Marke[\s\S]{0,180}geliştirdim/)
})

test('real optimized product icons exist as small valid WebP files', () => {
  for (const name of ['galata-finance-icon.webp', 'receipts-icon.webp']) {
    const fileUrl = new URL(`../public/projects/${name}`, import.meta.url)
    const buf = fs.readFileSync(fileUrl)
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${name} must start with RIFF`)
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${name} must be WEBP`)
    assert.ok(buf.length > 200 && buf.length < 15_000, `${name} should be a compact icon (${buf.length} bytes)`)
  }
})

test('booking allows Google appointment links and rejects other or missing destinations', async () => {
  const { appointmentUrl } = await import('../src/lib/meeting.ts')
  for (const url of ['https://calendar.app.google/abc123', 'https://calendar.google.com/calendar/appointments/schedules/Ab-c_123?gv=true']) {
    assert.equal(appointmentUrl(' ' + url + ' '), url)
  }
  for (const value of [undefined, '', 'http://calendar.app.google/test', 'https://calendar.app.google.evil.test/abc', 'https://calendar.google.com/calendar/u/0', 'https://calendar.app.google/@other', 'javascript:alert(1)']) {
    assert.equal(appointmentUrl(value), null)
  }
})
