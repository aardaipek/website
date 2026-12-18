import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const career = await import(pathToFileURL(path.join(root, 'src/lib/career.ts')).href)
const { jobs, education, person, skills, agentPractice, summary, tx, pdfFiles } = career

export function html(locale) {
  const items = jobs
    .map((job) => {
      const body = job.body ? `<p>${tx(locale, job.body)}</p>` : ''
      return `<section><h2>${tx(locale, job.org)}</h2><p>${job.role}</p><p>${tx(locale, job.period)}</p>${body}</section>`
    })
    .join('\n')
  const links = [
    { href: `mailto:${person.email}`, text: person.email },
    ...person.links.map((link) => ({ href: link.href, text: link.href.replace('https://', '') })),
  ]
    .map((link) => `<li><a href="${link.href}">${link.text}</a></li>`)
    .join('')
  return `<!doctype html>
<html lang="${locale}">
<meta charset="utf-8">
<title>${person.name} — CV</title>
<style>
  @page { size: A4; margin: 13mm 14mm; }
  html, body { margin: 0; }
  body {
    font-family: Arial, Helvetica, sans-serif;
    font-size: 10.3pt;
    line-height: 1.38;
    color: #232932;
    hyphens: none;
    font-kerning: none;
    font-variant-ligatures: none;
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }
  h1, h2, p, ul { margin: 0; }
  h1 { font-size: 23pt; line-height: 1.1; letter-spacing: -.6pt; }
  header { border-bottom: 1.5pt solid #965012; padding-bottom: 7pt; }
  header p { font-size: 11pt; font-weight: bold; margin: 3pt 0; }
  header span, section p:nth-child(3) { color: #485461; font-weight: normal; font-size: 9.2pt; display: inline; }
  header span::before, section p:nth-child(3)::before { content: '  ·  '; white-space: pre; }
  .practice { margin-top: 4.5pt; }
  ul { display: flex; justify-content: space-between; padding: 0; list-style: none; font-size: 9pt; }
  a { color: #354551; text-decoration: none; white-space: nowrap; }
  body > h2 { color: #83400c; font-size: 10.5pt; letter-spacing: .5pt; margin: 10pt 0 3.5pt; }
  body > h2:not(:first-of-type) { border-top: .6pt solid #d2d6d9; padding-top: 6.5pt; }
  section { break-inside: avoid; }
  section + section { margin-top: 7.5pt; }
  section h2, section p:nth-child(2) { display: inline; font-size: 10.5pt; }
  section p:nth-child(2)::before { content: '  /  '; white-space: pre; color: #687580; }
  section p:nth-child(4) { margin-top: 2pt; }
  .skills { line-height: 1.42; }
</style>
<header>
<h1>${person.name}</h1>
<p>${person.title}<span>${tx(locale, person.location)}</span></p>
<ul>${links}</ul>
</header>
<h2>${locale === 'tr' ? 'Profil' : 'Profile'}</h2>
<p>${tx(locale, summary)}</p>
<p class="practice">${tx(locale, agentPractice)}</p>
<h2>${locale === 'tr' ? 'Deneyim' : 'Experience'}</h2>
${items}
<h2>${locale === 'tr' ? 'Eğitim' : 'Education'}</h2>
<section><h2>${tx(locale, education.org)}</h2><p>${tx(locale, education.program)}</p><p>${education.period}</p></section>
<h2>${locale === 'tr' ? 'Beceriler' : 'Skills'}</h2>
<div class="skills">${skills.map(({ label, items }) => `<p><strong>${tx(locale, label)}</strong> · ${items.join(', ')}</p>`).join('')}</div>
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
