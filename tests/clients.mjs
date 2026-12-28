import assert from 'node:assert/strict'
import fs from 'node:fs'
import { launch } from './browser.mjs'
import { serve } from '../scripts/server.mjs'
import clients from '../src/data/clients.json' with { type: 'json' }
import inventory from '../reports/POST_LAUNCH_LOGOS.json' with { type: 'json' }

const expected = Object.entries(clients).map(([id, name]) => ({ src: '/assets/img/' + id + '.webp', name }))
assert.equal(expected.length, 18)
assert.deepEqual(
  expected,
  inventory.map(({ served, name }) => ({ src: served, name })),
)
const dir = 'reports/final'
fs.mkdirSync(dir, { recursive: true })
const browser = await launch()
const server = serve(4194)
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.route('https://**', (route) => route.abort())
  for (const path of ['/', '/about.html']) {
    for (const width of [320, 390, 430, 431, 700, 768, 960, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('http://127.0.0.1:4194' + path)
      const grid = page.locator('#clients')
      await grid.scrollIntoViewIfNeeded()
      const results = await grid.locator('img').evaluateAll(async (images) => {
        await document.fonts.ready
        return Promise.all(
          images.map(async (img) => {
            img.loading = 'eager'
            await img.decode()
            const r = img.getBoundingClientRect()
            const box = img.parentElement.getBoundingClientRect()
            if (
              !img.naturalWidth ||
              r.width < 1 ||
              r.height < 1 ||
              r.left < 0 ||
              r.right > innerWidth ||
              r.left < box.left ||
              r.right > box.right ||
              r.top < box.top ||
              r.bottom > box.bottom ||
              getComputedStyle(img).objectFit !== 'contain'
            )
              throw Error('Logo bounds: ' + img.alt)
            return { src: img.getAttribute('src'), name: img.alt }
          }),
        )
      })
      assert.deepEqual(results, expected)
      if ([390, 1440].includes(width))
        await grid.screenshot({
          path: dir + '/clients-' + (path === '/' ? 'home-' : 'about-') + width + '.jpg',
          quality: 90,
        })
    }
  }
  console.log(expected.length, 'client logos verified on Home and About at nine widths each')
} finally {
  await browser.close()
  server.close()
}
