import { launch } from './browser.mjs'
import { serve } from '../scripts/server.mjs'
import { read } from '../src/content.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser = await launch(),
  server = serve(4193)
const { pages } = read('reports/manifest.json')
let issues = []
try {
  const queue = pages.slice()
  await Promise.all(
    [0, 1, 2].map(async () => {
      const page = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' })
      page.on('pageerror', (e) => issues.push([page.url(), e.message]))
      page.on('console', (e) => {
        if (e.type() === 'error' && !page.url().endsWith('/404.html')) issues.push([page.url(), e.text()])
      })
      while (queue.length) {
        const p = queue.pop()
        await page.goto('http://127.0.0.1:4193' + p.url)
        for (const w of [375, 1280]) {
          await page.setViewportSize({ width: w, height: 812 })
          const errs = await page.evaluate(async () => {
            await document.fonts.ready
            const errors = []
            if (document.documentElement.scrollWidth > innerWidth + 1)
              errors.push('Page wider than viewport')
            for (const el of document.querySelectorAll('h1,h2,h3,.card,.more,.btn')) {
              if (!el.clientWidth) continue
              if (el.scrollWidth > el.clientWidth + 2)
                errors.push(el.textContent.slice(0, 40) + ' wider than box')
              if (el.closest('.card') && el.scrollHeight > el.clientHeight + 2)
                errors.push(el.textContent.slice(0, 40) + ' taller than box')
            }
            for (const img of document.images)
              if (img.complete && !img.naturalWidth && img.loading !== 'lazy')
                errors.push('Image ' + img.src)
            return errors
          })
          if (errs.length) issues.push([p.url, w, errs])
        }
      }
      await page.close()
    }),
  )
} finally {
  await browser.close()
  server.close()
}
console.log(pages.length, 'pages checked in Chrome at 375 and 1280', issues.length, issues.slice(0, 8))
fs.writeFileSync(
  'reports/all-pages.json',
  JSON.stringify({ count: pages.length, widths: [375, 1280], issues }, null, 2),
)
assert(!issues.length)
