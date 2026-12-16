import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const career = await import(pathToFileURL(path.join(root, 'src/lib/career.ts')).href)
const { jobs, education, person, technologies, summary, tx, pdfFiles } = career

export function html(locale) {
  const items = jobs
    .map((job) => {
      const body = job.body ? `<p>${tx(locale, job.body)}</p>` : ''
      return `<section><h2>${tx(locale, job.org)}</h2><p>${job.role}</p><p>${tx(locale, job.period)}</p>${body}</section>`
    })
    .join('\n')
  const links = [
    { href: `mailto:${person.email}`, text: person.email },
    ...person.links.map((link) => ({ href: link.href, text: link.href })),
  ]
    .map((link) => `<li><a href="${link.href}">${link.text}</a></li>`)
    .join('')
  return `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<title>${person.name} — CV</title>
<style>
  @page { size: A4; margin: 12mm 14mm; }
  html, body { margin: 0; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 9.5pt;
    line-height: 1.32;
    color: #111;
    hyphens: none;
    -webkit-hyphens: none;
    font-kerning: none;
    font-variant-ligatures: none;
    text-rendering: optimizeSpeed;
  }
  h1 { font-size: 18pt; font-weight: 700; margin: 0 0 2px; }
  h2 { font-size: 11pt; font-weight: 700; margin: 9px 0 3px; }
  p, li { margin: 0 0 2.5px; hyphens: none; -webkit-hyphens: none; }
  ul { margin: 0; padding: 0; list-style: none; }
  a { color: inherit; text-decoration: none; white-space: nowrap; word-break: keep-all; }
</style>
<h1>${person.name}</h1>
<p>${person.title}</p>
<p>${tx(locale, person.location)}</p>
<ul>${links}</ul>
<h2>${locale === 'tr' ? 'Profil' : 'Profile'}</h2>
<p>${tx(locale, summary)}</p>
<h2>${locale === 'tr' ? 'Deneyim' : 'Experience'}</h2>
${items}
<h2>${locale === 'tr' ? 'Eğitim' : 'Education'}</h2>
<p>${tx(locale, education.org)}</p>
<p>${tx(locale, education.program)}</p>
<p>${education.period}</p>
<h2>${locale === 'tr' ? 'Beceriler' : 'Skills'}</h2>
<p>${technologies}</p>
</html>`
}

const isMain = process.argv[1] ? pathToFileURL(process.argv[1]).href === import.meta.url : false
if (isMain) {
  const chrome = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ].find((file) => fs.existsSync(file))

  if (!chrome) {
    console.error('Chrome or Chromium is required to print the CV PDFs.')
    process.exit(1)
  }

  const outDir = path.join(root, 'public/cv')
  fs.mkdirSync(outDir, { recursive: true })

  for (const locale of ['tr', 'en']) {
    const file = path.join(outDir, path.basename(pdfFiles[locale]))
    const source = path.join(outDir, `cv-${locale}.html`)
    fs.writeFileSync(source, html(locale))
    const printed = spawnSync(
      chrome,
      ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--no-sandbox', `--print-to-pdf=${file}`, source],
      { encoding: 'utf8' },
    )
    fs.rmSync(source)
    if (printed.status !== 0 || !fs.existsSync(file)) {
      console.error(printed.stderr || printed.stdout)
      process.exit(printed.status || 1)
    }
    console.log(file)
  }
}
