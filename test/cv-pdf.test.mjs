import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const { html } = await import(pathToFileURL(path.join(root, 'scripts/build-cv-pdf.mjs')).href)
const link = '/URI (mailto:ardaipek66@gmail.com)'

test('CV html keeps the address and does not show a mailto prefix', () => {
  for (const locale of ['tr', 'en']) {
    const page = html(locale)
    assert.match(page, /<a href="mailto:ardaipek66@gmail.com">ardaipek66@gmail.com<\/a>/)
    assert.doesNotMatch(page, />mailto:/)
    assert.match(page, /font-family:\s*'Avenir Next', 'Helvetica Neue', Arial/)
    assert.match(page, /font-variant-ligatures:\s*none/)
  }
})

test('generated CV PDFs are single-page, keep an openable mailto link and no other mailto text', () => {
  for (const file of ['public/cv/arda-ipek-en.pdf', 'public/cv/arda-ipek-tr.pdf']) {
    const text = fs.readFileSync(path.join(root, file)).toString('latin1')
    assert.equal(text.match(/\/Type\s*\/Page\b/g)?.length, 1, `${file} must be single-page`)
    const box = text.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/)
    assert.ok(box && Math.abs(Number(box[1]) - 595) < 1 && Math.abs(Number(box[2]) - 842) < 1)
    assert.deepEqual(text.match(/\/URI \([^)]+\)/g), [
      file.endsWith('-tr.pdf') ? '/URI (https://ardaipek.net/tr)' : '/URI (https://ardaipek.net/)',
      link,
      '/URI (https://linkedin.com/in/ardaipek)',
      '/URI (https://github.com/aardaipek)',
    ])
    assert.equal(text.replace(link, '').includes('mailto:'), false)
  }
})

test('PrimeApps bullet names both AngularJS and Angular, as confirmed by Arda', () => {
  assert.match(html('tr'), /C#\/\.NET Core, AngularJS ve Angular ile ERP ve İK low-code uygulamaları geliştirdim\./)
  assert.match(html('en'), /Built ERP and HR low-code applications in C#\/\.NET Core, AngularJS and Angular\./)
})
