// Export guard (read-only; no screenshots or PDF). Run before every PDF export, with the dev server running:
//   npx slidev example.md --port 3030, then: node scripts/check-print-effects.mjs [http://localhost:3030]
// Loads the page Slidev exports from (/print?print=true) and fails when
//   1. <html> lacks the `print` class (theme/setup/main.ts hook missing: every html.print rule is dead), or
//   2. any slide element still carries an effect that Chromium's PDF writer rasterises into a soft-masked
//      image (blurred box/text shadow, blur or drop-shadow filter, backdrop-filter, blend mode, SVG blur filter).
//      macOS Preview draws those as grey/orange rectangles and halos in the exported PDF.
// Fix a failure in the theme or the slide; an `html.print` override in theme/styles/index.css, never `@media print`.
// Ported from the Omics-OS pitch decks.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
const deckDir = fileURLToPath(new URL('../', import.meta.url))
const { chromium } = createRequire(deckDir + 'package.json')('playwright-chromium')
const base = (process.argv[2] ?? 'http://localhost:3030').replace(/\/$/, '')

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 980, height: 551 } })
await page.route('**/*', r => { const u = r.request().url(); return /^https?:/.test(u) && new URL(u).origin !== new URL(base).origin ? r.abort() : r.continue() })
await page.goto(`${base}/print?print=true`, { waitUntil: 'networkidle' })
await page.waitForFunction(() => document.querySelectorAll('.slidev-page').length > 0, null, { timeout: 30000 })
await page.waitForTimeout(3000)
const res = await page.evaluate(() => {
  // Any non-zero blur radius inside a shadow list: "rgba(…) 0px 0px 22px 0px" → third length is the blur.
  const blurred = v => v !== 'none' && v.split(/,(?![^(]*\))/).some(s => { const l = s.replace(/rgba?\([^)]*\)|#[0-9a-f]+|inset/gi, '').trim().split(/\s+/); return parseFloat(l[2] ?? '0') > 0 })
  const problems = []
  const pages = [...document.querySelectorAll('.slidev-page')]
  pages.forEach((pg, i) => {
    for (const el of pg.querySelectorAll('*')) {
      const cs = getComputedStyle(el)
      if (cs.display === 'none' || cs.visibility === 'hidden') continue
      const hit = []
      if (blurred(cs.boxShadow)) hit.push(`box-shadow ${cs.boxShadow}`)
      if (blurred(cs.textShadow)) hit.push(`text-shadow ${cs.textShadow}`)
      if (/blur|drop-shadow|url\(/.test(cs.filter)) hit.push(`filter ${cs.filter}`)
      if (cs.backdropFilter && cs.backdropFilter !== 'none') hit.push(`backdrop-filter ${cs.backdropFilter}`)
      if (cs.mixBlendMode !== 'normal') hit.push(`mix-blend-mode ${cs.mixBlendMode}`)
      if (el.tagName.toLowerCase() === 'filter' && el.querySelector('feGaussianBlur, feDropShadow')) hit.push('svg blur filter')
      if (!hit.length) continue
      const cls = (el.getAttribute('class') ?? '').trim().split(/\s+/).slice(0, 3).join('.')
      problems.push(`slide ${i + 1}: <${el.tagName.toLowerCase()}${cls ? '.' + cls : ''}> ${hit.join(' | ')}`)
    }
  })
  return { htmlClass: document.documentElement.className, slides: pages.length, problems }
})
await browser.close()

console.log(`html class "${res.htmlClass}" · ${res.slides} slides scanned`)
const fails = [...(res.htmlClass.split(/\s+/).includes('print') ? [] : ['<html> has no "print" class: the theme/setup/main.ts export hook is missing or broken']), ...res.problems]
if (fails.length) { console.log('FAIL print effects\n' + fails.map(f => '  ' + f).join('\n')); process.exit(1) }
console.log('PASS print effects')
