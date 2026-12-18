import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const career = await import(pathToFileURL(path.join(root, 'src/lib/career.ts')).href)
const { person, summary, hirooRole, aiProjects, priorJobs, skills, education, labels, pdfFiles } = career

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function html(locale) {
  const L = labels[locale]

  const stripLinks = [
    { text: person.portfolio.label, href: person.portfolio.href[locale], primary: true },
    { text: person.email, href: `mailto:${person.email}` },
    ...person.links.map((item) => ({ text: item.label, href: item.href })),
  ]
    .map((item) => {
      const cls = item.primary ? ' class="primary-link"' : ''
      return `<a href="${esc(item.href)}"${cls}>${esc(item.text)}</a>`
    })
    .join('<span class="dot"> · </span>')

  const aiShowcaseHtml = aiProjects
    .map(
      (proj) => `<article class="ai-item">
        <div class="ai-head">
          <h3 class="ai-name">${esc(proj.name)}</h3>
          <span class="ai-sep"> · </span>
          <span class="ai-scope">${esc(proj.scope[locale])}</span>
        </div>
        <p class="ai-desc">${esc(proj.text[locale])}</p>
      </article>`,
    )
    .join('\n')

  const priorJobsHtml = priorJobs
    .map((job) => {
      const bullets = job.bullets?.[locale]
      const listHtml = bullets
        ? `<ul class="exp-list">${bullets.map((b) => `<li>${esc(b)}</li>`).join('\n')}</ul>`
        : ''
      const cls = bullets ? 'exp-item' : 'exp-item exp-compact'
      return `<article class="${cls}">
        <div class="row-head">
          <div class="row-left">
            <h3 class="exp-org">${esc(job.org)}</h3>
            <span class="exp-role"> ${esc(job.role)}</span>
          </div>
          <span class="date"> ${esc(job.period[locale])}</span>
        </div>
        ${listHtml}
      </article>`
    })
    .join('\n')

  const skillsHtml = skills
    .map(
      (group) => `<div class="tech-row">
        <span class="tech-key">${esc(group.label[locale])}</span>
        <span class="tech-val"> ${esc(group.items.join(' · '))}</span>
      </div>`,
    )
    .join('\n')

  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<title>${esc(person.name)} — CV (B · ${locale.toUpperCase()})</title>
<style>
  @page {
    size: A4;
    margin: 14.5mm 16mm 14.5mm 16mm;
  }
  * {
    box-sizing: border-box;
  }
  html, body {
    margin: 0;
    padding: 0;
    background: #ffffff;
  }
  body {
    font-family: 'Avenir Next', 'Helvetica Neue', Arial, sans-serif;
    font-size: 9.45pt;
    line-height: 1.46;
    color: #161e29;
    font-variant-ligatures: none;
    font-variant-numeric: tabular-nums;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Header — Swiss Technical Monograph */
  header {
    border-top: 2.8pt solid #1b435d;
    padding-top: 9.5pt;
    margin-bottom: 12.5pt;
  }
  .name-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12pt;
  }
  h1 {
    font-size: 21pt;
    font-weight: 700;
    letter-spacing: -0.025em;
    line-height: 1.1;
    color: #0f1722;
    margin: 0;
  }
  .location {
    font-size: 8.65pt;
    font-weight: 500;
    color: #526071;
    white-space: nowrap;
  }
  .title {
    font-size: 10.2pt;
    font-weight: 600;
    color: #1b435d;
    margin: 3pt 0 8.5pt 0;
    letter-spacing: -0.005em;
  }
  .contact-strip {
    display: flex;
    align-items: center;
    padding: 5pt 9.5pt;
    background: #f4f7fa;
    border: 0.6pt solid #dce4ec;
    border-radius: 2pt;
    font-size: 8.5pt;
  }
  .contact-strip a {
    color: #293848;
    text-decoration: none;
    white-space: nowrap;
  }
  .contact-strip a.primary-link {
    color: #1b435d;
    font-weight: 600;
  }
  .contact-strip .dot {
    color: #9fb0c0;
    white-space: pre;
    padding: 0 2.5pt;
  }

  /* Summary */
  .summary {
    margin: 0 0 13.5pt 0;
    font-size: 9.5pt;
    line-height: 1.49;
    color: #283342;
  }

  /* Sections */
  .section {
    margin-bottom: 13.5pt;
  }
  .section:last-child {
    margin-bottom: 0;
  }
  .section-bar {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-bottom: 8.5pt;
    padding-bottom: 3.5pt;
    border-bottom: 1.1pt solid #1b435d;
  }
  .section-bar-muted {
    border-bottom: 0.7pt solid #cfd8e2;
  }
  .section-title {
    font-size: 8.25pt;
    font-weight: 700;
    letter-spacing: 0.1em;
    color: #1b435d;
    margin: 0;
  }
  .section-meta {
    font-size: 8.5pt;
    font-weight: 500;
    color: #495768;
    white-space: nowrap;
  }

  /* Selected AI Work — Left Accent Entries */
  .ai-list {
    display: flex;
    flex-direction: column;
    gap: 9pt;
  }
  .ai-item {
    border-left: 2.1pt solid #2a5d7c;
    padding: 0.5pt 0 0.5pt 9.5pt;
    break-inside: avoid;
  }
  .ai-head {
    display: flex;
    align-items: baseline;
    margin-bottom: 2.5pt;
  }
  .ai-name {
    font-size: 9.95pt;
    font-weight: 700;
    color: #0f1722;
    margin: 0;
  }
  .ai-sep {
    color: #9ab0c1;
    font-size: 8.5pt;
    white-space: pre;
  }
  .ai-scope {
    font-size: 8.45pt;
    font-weight: 600;
    color: #2a5d7c;
  }
  .ai-desc {
    margin: 0;
    color: #273240;
    font-size: 9.25pt;
    line-height: 1.44;
  }

  /* Prior Experience */
  .exp-item {
    margin-bottom: 10pt;
    break-inside: avoid;
  }
  .exp-item:last-child {
    margin-bottom: 0;
  }
  .exp-compact {
    margin-top: 8pt;
  }
  .row-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12pt;
    margin-bottom: 3pt;
  }
  .exp-compact .row-head {
    margin-bottom: 0;
  }
  .row-left {
    display: flex;
    align-items: baseline;
    gap: 6pt;
  }
  .exp-org {
    font-size: 9.95pt;
    font-weight: 700;
    color: #0f1722;
    margin: 0;
  }
  .exp-role {
    font-size: 9.35pt;
    font-weight: 500;
    color: #4f5d6e;
  }
  .date {
    font-size: 8.55pt;
    font-weight: 500;
    color: #526071;
    white-space: nowrap;
    flex-shrink: 0;
  }
  /* Native list-style marker keeps Chromium PDF text flow 100% linear (no position: relative) */
  .exp-list {
    margin: 0;
    padding-left: 11.5pt;
    list-style-type: '–  ';
  }
  .exp-list li {
    margin: 0 0 3pt 0;
    color: #273240;
    font-size: 9.25pt;
    line-height: 1.44;
  }
  .exp-list li:last-child {
    margin-bottom: 0;
  }
  .exp-list li::marker {
    color: #5f7a90;
    font-weight: 600;
  }

  /* Technical Skills */
  .tech-list {
    display: flex;
    flex-direction: column;
    gap: 4.2pt;
  }
  .tech-row {
    display: flex;
    align-items: baseline;
    font-size: 9.15pt;
    line-height: 1.4;
  }
  .tech-key {
    width: 86pt;
    flex-shrink: 0;
    font-weight: 700;
    color: #1b435d;
  }
  .tech-val {
    color: #283342;
  }

  /* Education */
  .edu-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12pt;
  }
  .edu-left {
    display: flex;
    align-items: baseline;
    gap: 6pt;
  }
</style>
</head>
<body>
  <header>
    <div class="name-row">
      <h1>${esc(person.name)}</h1>
      <span class="location"> ${esc(person.location[locale])}</span>
    </div>
    <p class="title">${esc(person.title)}</p>
    <div class="contact-strip">${stripLinks}</div>
  </header>

  <p class="summary">${esc(summary[locale])}</p>

  <section class="section">
    <div class="section-bar">
      <h2 class="section-title">${esc(L.selectedAi)} · ${esc(hirooRole.org.toUpperCase())}</h2>
      <span class="section-meta"> ${esc(hirooRole.role)} · ${esc(hirooRole.period[locale])}</span>
    </div>
    <div class="ai-list">
      ${aiShowcaseHtml}
    </div>
  </section>

  <section class="section">
    <div class="section-bar section-bar-muted">
      <h2 class="section-title">${esc(L.priorExperience)}</h2>
    </div>
    ${priorJobsHtml}
  </section>

  <section class="section">
    <div class="section-bar section-bar-muted">
      <h2 class="section-title">${esc(L.skills)}</h2>
    </div>
    <div class="tech-list">
      ${skillsHtml}
    </div>
  </section>

  <section class="section">
    <div class="section-bar section-bar-muted">
      <h2 class="section-title">${esc(L.education)}</h2>
    </div>
    <div class="edu-row">
      <div class="edu-left">
        <span class="exp-org">${esc(education.org[locale])}</span>
        <span class="exp-role"> ${esc(education.program[locale])}</span>
      </div>
      <span class="date"> ${esc(education.period)}</span>
    </div>
  </section>
</body>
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
