import assert from 'node:assert/strict'
import fs from 'node:fs'
import { test } from 'node:test'

const parse = await import(new URL('../src/lib/public-writing-parse.ts', import.meta.url).href)
const activity = await import(new URL('../src/lib/agent-activity.ts', import.meta.url).href)
const projects = await import(new URL('../src/lib/projects.ts', import.meta.url).href)
const kvitto = await import(new URL('../src/lib/kvitto-tool.ts', import.meta.url).href)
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

test('snapshot running_agents and active payload enforce allow-list, fresh 0, and 3h freshness window', () => {
  const now = Date.parse('2026-12-16T12:00:00.000Z')
  const iso = (offsetMs) => new Date(now + offsetMs).toISOString()
  const ts = (offsetMs) => String((now + offsetMs) / 1000)
  const freshMs = activity.FRESH_FOR

  // Snapshot row: allow-lists claude + codex + antigravity, ignores t3 host count
  const snapOk = activity.parseSnapshotRunningRow(
    { ts: ts(-10 * 60_000), running_agents: { claude: 2, codex: 1, antigravity: 0, t3: 4 } },
    now,
  )
  assert.deepEqual(snapOk, {
    sampled_at: iso(-10 * 60_000),
    active: 3,
    fresh_for_ms: freshMs,
    scope: 'snapshot',
  })

  // Snapshot row: stringified JSON and fresh 0 are valid
  const snapZero = activity.parseSnapshotRunningRow(
    {
      collected_at: iso(-5_000),
      running_agents: JSON.stringify({ claude: 0, codex: 0, antigravity: 0, t3: 2 }),
    },
    now,
  )
  assert.deepEqual(snapZero, {
    sampled_at: iso(-5_000),
    active: 0,
    fresh_for_ms: freshMs,
    scope: 'snapshot',
  })

  // Snapshot row: exact 3h boundary valid; > 3h, future, missing allow-listed key, corrupt JSON -> null
  assert.notEqual(
    activity.parseSnapshotRunningRow(
      { ts: ts(-freshMs), running_agents: { claude: 1, codex: 0, antigravity: 0 } },
      now,
    ),
    null,
  )
  assert.equal(
    activity.parseSnapshotRunningRow(
      { ts: ts(-freshMs - 1), running_agents: { claude: 1, codex: 0, antigravity: 0 } },
      now,
    ),
    null,
  )
  assert.equal(
    activity.parseSnapshotRunningRow(
      { ts: ts(1000), running_agents: { claude: 1, codex: 0, antigravity: 0 } },
      now,
    ),
    null,
  )
  assert.equal(
    activity.parseSnapshotRunningRow({ ts: ts(-1000), running_agents: { claude: 1, codex: 0 } }, now),
    null,
  )
  assert.equal(activity.parseSnapshotRunningRow({ ts: ts(-1000), running_agents: '{bad' }, now), null)
  assert.equal(activity.parseSnapshotRunningRow(null, now), null)

  // Client payload validation: fresh positive, fresh 0, TTL clamped to FRESH_FOR, shorter TTL respected
  const ok = activity.parseActiveAgentsRow(
    { sampled_at: iso(-10_000), active: 3, fresh_for_ms: freshMs, scope: 'snapshot' },
    now,
  )
  assert.deepEqual(ok, { sampled_at: iso(-10_000), active: 3, fresh_for_ms: freshMs, scope: 'snapshot' })
  assert.equal(activity.activeRemainingMs(ok, now), freshMs - 10_000)

  const zero = activity.parseActiveAgentsRow(
    { sampled_at: iso(-5_000), active: 0, fresh_for_ms: freshMs, scope: 'snapshot' },
    now,
  )
  assert.deepEqual(zero, { sampled_at: iso(-5_000), active: 0, fresh_for_ms: freshMs, scope: 'snapshot' })

  const clamped = activity.parseActiveAgentsRow(
    { sampled_at: iso(-freshMs), active: 2, fresh_for_ms: freshMs * 2, scope: 'snapshot' },
    now,
  )
  assert.equal(clamped?.fresh_for_ms, freshMs)
  assert.equal(
    activity.parseActiveAgentsRow(
      { sampled_at: iso(-freshMs - 1), active: 2, fresh_for_ms: freshMs * 2, scope: 'snapshot' },
      now,
    ),
    null,
  )
  assert.equal(
    activity.parseActiveAgentsRow(
      { sampled_at: iso(-30_001), active: 1, fresh_for_ms: 30_000, scope: 'snapshot' },
      now,
    ),
    null,
  )

  // Future, wrong scope (including legacy t3), invalid timestamp, non-integer, negative, out of bounds, missing -> null
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(1000), active: 1, fresh_for_ms: freshMs, scope: 'snapshot' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: 1, fresh_for_ms: freshMs, scope: 't3' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: '2026-12-16', active: 1, fresh_for_ms: freshMs, scope: 'snapshot' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: 1.5, fresh_for_ms: freshMs, scope: 'snapshot' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: -1, fresh_for_ms: freshMs, scope: 'snapshot' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: 1001, fresh_for_ms: freshMs, scope: 'snapshot' }, now), null)
  assert.equal(activity.parseActiveAgentsRow({ sampled_at: iso(-1000), active: null, fresh_for_ms: freshMs, scope: 'snapshot' }, now), null)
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
  for (const hidden of ['shopthread', 'place-timer', 'shiploud', 'mulk', 'hiroo-studio', 'ardaipek-net', 'kvitto']) {
    assert.equal(projects.getProject('tr', hidden), undefined)
  }
  assert.deepEqual(projects.detailSlugs, ['galata-finance', 'receipts'])
  assert.ok(projects.getProjects('en').every((item) => typeof item.startedAt === 'string' && item.startedAt.length > 0))
})

test('Kvitto is a date-free list row with localized index href, not a ProjectSource', () => {
  for (const locale of ['en', 'tr']) {
    const row = kvitto.kvittoTool.listRow(locale)
    assert.equal(row.slug, 'kvitto')
    assert.equal(row.name, 'Kvitto')
    assert.equal(row.status, 'building')
    assert.deepEqual(row.platforms, [])
    assert.equal(row.tagline, row.contribution)
    assert.equal('startedAt' in row, false)
    assert.equal('detail' in row, false)
    assert.equal(projects.projectIndexHref(locale, row), locale === 'tr' ? '/tr/projects/kvitto' : '/projects/kvitto')
  }
  assert.equal(kvitto.kvittoTool.sourceLabel, 'Open source')
  assert.equal(kvitto.kvittoTool.copy.en.githubLabel, 'Open source')
  assert.equal(kvitto.kvittoTool.copy.tr.githubLabel, 'Open source')
  assert.equal(kvitto.kvittoTool.repo, 'https://github.com/aardaipek/kvitto')
  assert.match(kvitto.kvittoTool.example, /Estimated total \(USD\) ≈ \$0\.76 · 400,820 tokens/)
  assert.match(kvitto.kvittoTool.example, /First message\s+\$0\.49\s+65%/)
  assert.match(kvitto.kvittoTool.example, /2 later messages\s+\$0\.21\s+27%/)
  assert.match(kvitto.kvittoTool.example, /Re-reading earlier text\s+\$0\.06\s+8%/)
  assert.equal(kvitto.kvittoTool.example.includes('$0.00'), false)
  assert.equal(kvitto.kvittoTool.copy.en.exampleCaption, 'This example from the Kvitto README uses made-up data.')
  assert.equal(kvitto.kvittoTool.copy.tr.exampleCaption, 'Kvitto README’sindeki bu örnekte tüm veriler kurgusaldır.')
  assert.match(kvitto.kvittoTool.copy.en.numbers, /“Could not read”/)
  assert.match(kvitto.kvittoTool.copy.tr.numbers, /Kvitto maliyeti okuyamadığında fişte sıfır yerine “Could not read” gösterir/)
  assert.equal(
    kvitto.kvittoTool.copy.en.limits[3],
    'Kvitto has only been tested on macOS. The browser page has only been tested in Chrome.',
  )
  assert.equal(
    kvitto.kvittoTool.copy.tr.limits[3],
    'Kvitto yalnızca macOS’ta denendi. Web arayüzü yalnızca Chrome’da test edildi.',
  )
  assert.equal(projects.projectIndexHref('en', { slug: 'galata-finance', name: 'Galata Finance', status: 'live', platforms: [], tagline: 't' }), '/projects/galata-finance')
})

test('CV html is single-column ATS from shared source, EN Istanbul, no REST API claim, no phone or separate projects section', () => {
  for (const locale of ['tr', 'en']) {
    const page = html(locale)
    assert.match(
      page,
      /Senior Software Engineer \| Applied AI &amp; Agentic Systems|Senior Software Engineer \| Applied AI & Agentic Systems/,
    )
    assert.match(page, locale === 'tr' ? /Nis 2026 – Bugün/ : /Apr 2026 – Present/)
    assert.match(page, locale === 'tr' ? /Haz 2023 – Eyl 2026/ : /Jun 2023 – Sep 2026/)
    assert.match(page, locale === 'tr' ? /İstanbul, UTC\+3/ : /Istanbul, UTC\+3/)
    assert.match(page, /C#\/\.NET/)
    assert.match(page, /AngularJS/)
    assert.match(page, /low-code/)
    assert.match(page, /OAuth 2\.1\/PKCE/)
    assert.match(page, /MCP/)
    assert.match(page, /125/)
    assert.match(page, /127/)
    assert.match(page, /Shiploud/)
    assert.match(page, /LLM Evaluation/)
    assert.doesNotMatch(page, /REST API|Shopthread|Seçili projeler|Selected projects|tel:/)
    assert.equal(page.includes('display:grid') || page.includes('column-count'), false)
  }
  const en = html('en')
  assert.equal(en.includes('İstanbul, UTC+3'), false)
  assert.match(en, /I spent seven years building backend and full-stack applications/)
  assert.match(en, /125\/127 quotes.*15 runs on 3 synthetic chats/)
  assert.match(en, /two models met the script length target every time/)
  assert.doesNotMatch(en, /55 seconds per script|218 seconds/)
  const tr = html('tr')
  assert.match(tr, /Üç Türkçe kanal için 4 modeli karşılaştırdım\. İki model de üç kanalın tamamında senaryo uzunluğu hedefini karşıladı\./)
  assert.doesNotMatch(tr, /daha hızlı|hızlı olanı|55 saniye|218 saniye/)
  assert.match(tr, /Yedi yıldır yazılım geliştiriyorum/)
  assert.match(tr, /3 sentetik sohbette 15 denemede üretilen 127 alıntının 125’i/)
  assert.match(tr, /De Marke Labs<\/h3>\s*<span class="exp-role"> Junior Software Developer<\/span>\s*<\/div>\s*<span class="date"> Nis 2019 – Eyl 2019<\/span>\s*<\/div>\s*<\/article>/)
  assert.doesNotMatch(tr, /De Marke[\s\S]{0,180}katkı|De Marke[\s\S]{0,180}geliştirdim/)
})

test('real optimized product icons exist as small valid WebP files', () => {
  for (const name of ['galata-finance-icon.webp', 'receipts-icon.webp', 'kvitto-icon.webp']) {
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

test('engineering quality uses 4-step vertical gate chain in TR and EN with no Receipts or number leakage', async () => {
  const { engineeringQuality, tx } = await import('../src/lib/career.ts')
  assert.equal(engineeringQuality.steps.length, 4)

  const expected = {
    tr: {
      title: 'Mühendislik kalitesi',
      steps: ['Kapsam ve mimari', 'Bağımsız inceleme', 'Otomatik kontroller', 'Merge ve yayın'],
      linkLabel: 'Çalışma biçimim',
    },
    en: {
      title: 'Engineering quality',
      steps: ['Scope and architecture', 'Independent review', 'Automated checks', 'Merge and release'],
      linkLabel: 'How I work',
    },
  }

  for (const locale of ['tr', 'en']) {
    assert.equal(tx(locale, engineeringQuality.title), expected[locale].title)
    assert.equal(tx(locale, engineeringQuality.linkLabel), expected[locale].linkLabel)
    assert.deepEqual(
      engineeringQuality.steps.map((step) => tx(locale, step.title)),
      expected[locale].steps,
    )
    const bodies = engineeringQuality.steps.map((step) => tx(locale, step.body))
    const combined = [
      tx(locale, engineeringQuality.title),
      tx(locale, engineeringQuality.linkLabel),
      ...engineeringQuality.steps.flatMap((step) => [tx(locale, step.title), tx(locale, step.body)]),
    ].join(' ')
    assert.doesNotMatch(combined, /Receipts|sentetik|synthetic|\d/)

    // Step 2: independent AI model review, no "ya da ben" / "or I"
    assert.match(bodies[1], /\bAI\b/)
    assert.doesNotMatch(bodies[1], /ya da ben|\bor I\b/)

    // Steps 1-4: no first-person human emphasis
    const firstPersonPattern = locale === 'tr' ? /\bben\b|kendim/i : /\bI\b|myself/
    for (const body of bodies) {
      assert.doesNotMatch(body, firstPersonPattern)
    }

    // Step 3: automated checks and mandatory agent handoff tasks
    const step3 = bodies[2]
    if (locale === 'tr') {
      assert.match(step3, /test, build ve güvenlik taramasından geçiyor/i)
      assert.match(step3, /ajanların teslim için zorunlu görevleri/i)
    } else {
      assert.match(step3, /tests, a build and a security scan/i)
      assert.match(step3, /agents have to complete the required tasks before handing off/i)
    }

    // Step 4: releases require approval; automatic merge/deploy claims are absent.
    const step4 = bodies[3]
    if (locale === 'tr') {
      assert.equal(step4, 'Yayın için onay gerekir.')
    } else {
      assert.equal(step4, 'Releases require approval.')
    }
    assert.doesNotMatch(step4, /merge|deploy|otomatik|automatic/i)
  }
})

test('AI usage block does not render stale or last-update notice in TR or EN', () => {
  const careerHomeSource = fs.readFileSync(
    new URL('../src/components/career-home.tsx', import.meta.url),
    'utf8',
  )
  assert.doesNotMatch(
    careerHomeSource,
    /usageUpdated|Son güncelleme|Bu kayıt güncel değil|Last update|This record is not current/,
  )
})

test('agent tool copy exists in both languages with screenshots described and no download or signup wording', async () => {
  const { agentTool } = await import('../src/lib/agent-tool.ts')
  assert.equal(agentTool.betaLabel, 'Beta')
  assert.equal(agentTool.path, `/projects/${agentTool.slug}`)
  for (const locale of ['tr', 'en']) {
    const copy = agentTool.copy[locale]
    assert.deepEqual(copy.sections.map((section) => section.screen), ['overview', 'lessons', 'rules'])
    assert.ok(copy.intro.startsWith(copy.description))
    assert.equal(copy.limits.items.length, 4)
    for (const section of copy.sections) {
      assert.ok(section.alt.length > 0 && section.alt.length <= 140)
      assert.ok(section.altPhone.length > 0 && section.altPhone.length <= 140)
      for (const caption of [section.caption, section.captionCrop ?? section.caption]) {
        assert.equal((caption.match(/`/g) ?? []).length % 2, 0, caption)
      }
    }
    assert.doesNotMatch(JSON.stringify(copy), /waitlist|bekleme listesi|coming soon|yakında|TestFlight/i)
  }
  assert.equal(agentTool.copy.tr.interfaceNote, undefined)
  assert.ok(agentTool.copy.en.interfaceNote)
})
