import assert from 'node:assert/strict'
import { test } from 'node:test'

const { cases, caseSlugs, getCase } = await import(new URL('../src/lib/cases.ts', import.meta.url).href)
const career = await import(new URL('../src/lib/career.ts', import.meta.url).href)

const locales = ['tr', 'en']

test('each approved case exists in Turkish and English with the same section structure', () => {
  assert.deepEqual([...caseSlugs], ['agent-orchestration', 'galata-finance', 'receipts', 'shiploud'])
  for (const slug of caseSlugs) {
    const tr = cases[slug].tr
    const en = cases[slug].en
    assert.equal(tr.sections.length, en.sections.length, `${slug}: TR and EN section counts differ`)
    const minSections = slug === 'agent-orchestration' ? 4 : 5
    assert.ok(tr.sections.length >= minSections, `${slug} tr: expected at least ${minSections} sections`)
  }
})

test('titles and descriptions are unique per page and the description is the first lead sentence', () => {
  const titles = []
  const descriptions = []
  for (const slug of caseSlugs) {
    for (const locale of locales) {
      const c = getCase(locale, slug)
      assert.ok(c, `${slug} ${locale} missing`)
      titles.push(c.title)
      descriptions.push(c.description)
      assert.ok(c.lead.startsWith(c.description), `${slug} ${locale}: description must open the lead`)
      assert.ok(c.description.length <= 200, `${slug} ${locale}: description too long for a meta tag`)
    }
  }
  assert.equal(new Set(titles).size, titles.length, 'titles must be unique')
  assert.equal(new Set(descriptions).size, descriptions.length, 'descriptions must be unique')
})

test('every table row matches its header width and no text is empty or has an unpaired code marker', () => {
  for (const slug of caseSlugs) {
    for (const locale of locales) {
      const c = getCase(locale, slug)
      const texts = [c.title, c.description, c.lead]
      for (const section of c.sections) {
        assert.ok(section.heading.trim().length > 0, `${slug} ${locale}: empty heading`)
        assert.ok(section.blocks.length > 0, `${slug} ${locale}: empty section ${section.heading}`)
        for (const block of section.blocks) {
          if (block.kind === 'p') texts.push(block.text)
          if (block.kind === 'ul') {
            assert.ok(block.items.length > 0, `${slug} ${locale}: empty list`)
            texts.push(...block.items)
          }
          if (block.kind === 'table') {
            assert.ok(block.label.trim().length > 0, `${slug} ${locale}: table needs an accessible label`)
            for (const row of block.rows) {
              assert.equal(row.length, block.head.length, `${slug} ${locale}: row width differs from header`)
            }
            texts.push(...block.head, ...block.rows.flat())
          }
        }
      }
      for (const text of texts) {
        assert.ok(text.trim().length > 0, `${slug} ${locale}: empty text`)
        assert.equal((text.match(/`/g) ?? []).length % 2, 0, `${slug} ${locale}: unpaired backtick in "${text.slice(0, 40)}"`)
      }
    }
  }
})

test('the Shiploud comparison table keeps the approved four-model rows in both languages', () => {
  for (const locale of locales) {
    const table = getCase(locale, 'shiploud').sections
      .flatMap((s) => s.blocks)
      .find((b) => b.kind === 'table')
    assert.ok(table, `${locale}: shiploud table missing`)
    assert.equal(table.rows.length, 4)
    assert.deepEqual(table.rows.map((r) => r[0]), [
      'Gemini 3.8 Flash',
      'Mistral Large 4',
      'DeepSeek v4.1 Flash',
      'GLM 5.3 Flash',
    ])
  }
})

test('every CV AI work item points to a case study that exists', () => {
  const slugs = career.aiProjects.map((p) => p.caseSlug)
  assert.deepEqual(slugs, ['agent-orchestration', 'galata-finance', 'receipts', 'shiploud'])
  for (const slug of slugs) {
    assert.ok(caseSlugs.includes(slug), `${slug} is not a known case`)
  }
})

test('unknown locale or slug resolves to no case, so the route can return 404', () => {
  assert.equal(getCase('de', 'receipts'), null)
  assert.equal(getCase('en', 'missing'), null)
  assert.equal(getCase('en', '../receipts'), null)
})
