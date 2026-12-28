import { launch } from './browser.mjs'
import { webkit } from 'playwright'
import { serve } from '../scripts/server.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { co, blog } from '../src/content.mjs'
const dir = process.env.KMW_REVIEW_OUTPUT || 'reports/after'
fs.mkdirSync(dir, { recursive: true })
const server = serve(4188),
  url = 'http://127.0.0.1:4188'
const browser = await launch()
const issues = [],
  audits = [],
  runs = []
const pages = [
  '/',
  '/services/',
  '/services/bridge-welding-remediation/',
  '/industries/locks-dams/',
  '/past-performance/railroad-trestle/',
  '/areas/',
  '/areas/newport-news-va.html',
  '/blog/',
  blog[0].url,
  '/qualifications/',
  '/procurement/',
  '/contact/',
  '/careers/',
]
const widths = [320, 375, 390, 430, 700, 701, 768, 960, 961, 1024, 1280, 1440, 1920]
const mobile = (width) => width < 700
const snap = async (page, name, fullPage = false) =>
  page.screenshot({ path: dir + '/' + name + '.jpg', quality: 83, fullPage })
async function sizes(engine, name, values) {
  for (const width of values) {
    const page = await engine.newPage({
      viewport: { width, height: width <= 430 ? 844 : 960 },
      isMobile: mobile(width),
      hasTouch: mobile(width),
      reducedMotion: 'reduce',
    })
    page.setDefaultTimeout(5500)
    page.on('pageerror', (e) => issues.push([name, width, 'exception', e.message]))
    page.on('console', (e) => {
      if (e.type() === 'error') issues.push([name, width, 'console', e.text()])
    })
    page.on('response', (r) => {
      if (r.status() >= 400) issues.push([name, width, 'HTTP', r.url()])
    })
    for (const [i, path] of pages.entries()) {
      await page.goto(url + path)
      await page.evaluate(() => document.fonts.ready)
      const errors = await page.evaluate(() => {
        let found = []
        if (document.documentElement.scrollWidth > innerWidth + 1) found.push('document overflow')
        for (const e of document.querySelectorAll(
          'h1,h2,h3,.btn,summary,button,.label,.card,form,label,footer a,#primary>a',
        )) {
          const r = e.getBoundingClientRect()
          if (
            r.width &&
            (r.left < -1 ||
              r.right > innerWidth + 1 ||
              (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0))
          )
            found.push('overflow ' + e.textContent.trim().slice(0, 45))
        }
        const logo = document.querySelector('header .brand').getBoundingClientRect(),
          cta = document.querySelector('header .btn').getBoundingClientRect()
        if (logo.right > cta.left || cta.right > innerWidth) found.push('header collision')
        return found
      })
      if (errors.length) issues.push([name, width, path, ...errors])
      runs.push([name, width, path, errors.length])
      if (i === 0 || ([390, 1440].includes(width) && name === 'chrome')) {
        await snap(page, name + '-' + width + '-' + i)
      }
      if (!i) {
        assert.equal(await page.locator('video').getAttribute('src'), null)
        if (width <= 960) await page.locator('#toggle').check()
        await page.locator('summary').first().click()
        await page
          .getByRole('link', { name: 'All Capabilities', exact: true })
          .first()
          .waitFor({ state: 'visible' })
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('details[open]').count(), 0)
        if (width <= 960) {
          await page.keyboard.press('Escape')
          assert.equal(await page.locator('#toggle').isChecked(), false)
        }
      }
      if ([390, 1440].includes(width) && name === 'chrome') {
        await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
        const findings = await page.evaluate(async () =>
          (
            await window.axe.run(document, {
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] },
            })
          ).violations.map((v) => [v.id, v.impact, v.nodes.map((n) => n.target.join(' ')).slice(0, 4)]),
        )
        audits.push({ path, width, findings })
        if (findings.length) console.log(path, width, findings)
      }
    }
    console.log(name, width, 'tested')
    await page.close()
  }
}
async function functionality() {
  const plain = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } })
  await plain.goto(url)
  await plain.locator('#toggle').check()
  await plain.locator('summary').first().click()
  await plain.locator('#primary a[href="/services/"]').click()
  await plain.waitForURL('**/services/')
  await plain.close()
  const page = await browser.newPage()
  page.on('pageerror', (e) => issues.push(e.message))
  page.setDefaultTimeout(8000)
  await page.route('https://**', (r) => r.abort())
  for (const width of [1440, 390]) {
    const mobileVersion = mobile(width)
    await page.setViewportSize({ width, height: 844 })
    await page.goto(url)
    const video = page.locator('video')
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0.1)
    assert.equal(
      await video.getAttribute('src'),
      '/assets/video/kings-hero-' + (mobileVersion ? 'mobile' : 'desktop') + '.mp4',
    )
    assert.equal(
      await page.evaluate(
        () =>
          new Set(
            performance
              .getEntriesByType('resource')
              .filter((e) => e.name.includes('.mp4'))
              .map((e) => e.name),
          ).size,
      ),
      1,
    )
    await page.locator('.play').click()
    assert.equal(await video.evaluate((v) => v.paused), true)
    await page.locator('.play').click()
    await page.waitForFunction(() => !document.querySelector('video').paused)
    await page.evaluate(() => window.scrollTo(0, 2300))
    await page.waitForFunction(() => document.querySelector('video').paused)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForFunction(() => !document.querySelector('video').paused)
    await page.locator('.play').click()
  }
  await page.goto(url + '/')
  await page.locator('#toggle').check()
  await page.getByText('Industries', { exact: true }).first().click()
  await page.locator('#primary a[href="/industries/locks-dams/"]').click()
  await page.waitForURL('**/industries/locks-dams/')
  await page.goto(url + '/blog/')
  await page.selectOption('#category', { label: 'Bridge Welding' })
  assert(
    (await page.locator('.post:visible').count()) > 0 && (await page.locator('.post[hidden]').count()) > 0,
  )
  let status = 422,
    received = 0
  await page.route(co.form, async (route) => {
    if (route.request().method() === 'OPTIONS')
      return route.fulfill({
        status: 204,
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST' },
      })
    const data = route.request().postDataBuffer()?.toString() || ''
    received++
    if (!data.includes('preview@example.com') || !data.includes('sample.pdf') || !data.includes('scope.JPG') ||
        !route.request().headers()['content-type']?.startsWith('multipart/form-data; boundary='))
      issues.push('Form payload missing')
    if (status === 0) return route.abort()
    await route.fulfill({
      status,
      json: { ok: status === 200 },
      headers: { 'access-control-allow-origin': '*' },
    })
  })
  for (const path of ['/contact/', '/careers/']) {
    await page.goto(url + path)
    assert.equal(await page.locator('form').evaluate((f) => f.checkValidity()), false)
    await page.fill('#name', 'Local Test')
    await page.fill('#email', 'preview@example.com')
    await page.fill('#message', 'Local mock')
    const submit = page.locator('form button')
    const previous = received
    for (const sizes of [Array(11).fill(1), [25_000_001], Array(4).fill(25_000_000)]) {
      await page.locator('#attachments').evaluate((input, bytes) => {
        const data = new DataTransfer()
        const buffer = new Uint8Array(Math.max(...bytes))
        for (const [i, size] of bytes.entries())
          data.items.add(new File([buffer.subarray(0, size)], 'large-' + i + '.pdf', { type: 'application/pdf' }))
        input.files = data.files
      }, sizes)
      await submit.click()
      await page.getByRole('status').filter({ hasText: 'Choose up to 10 attachments' }).waitFor()
      assert.equal(received, previous)
    }
    await page.setInputFiles('#attachments', { name: 'unsupported.txt', mimeType: 'text/plain', buffer: Buffer.from('Mock') })
    await submit.click()
    await page.getByText('Choose PDF, JPG', {exact:false}).waitFor()
    assert.equal(received, previous)
    await page.setInputFiles('#attachments', [
      { name: 'sample.pdf', mimeType: 'application/pdf', buffer: Buffer.from('Local test') },
      { name: 'scope.JPG', mimeType: 'image/jpeg', buffer: Buffer.from('Local test') },
    ])
    status = 413
    await submit.click()
    await page.getByText('The attachments are too large', { exact: false }).waitFor()
    status = 429
    await submit.click()
    await page.getByText('temporarily busy', { exact: false }).waitFor()
    for (status of [422, 0]) {
      await submit.click()
      await page.getByText('We could not confirm', { exact: false }).waitFor()
      assert.equal(await page.inputValue('#message'), 'Local mock')
      assert.equal(await submit.isEnabled(), true)
    }
    status = 200
    await submit.click()
    if (path === '/contact/') await page.waitForURL('**/quote-request-received/')
    else await page.getByText('Thank you. Your information', { exact: false }).waitFor()
  }
  assert.equal(received, 10)
  await page.goto(url + '/docs.html?ref=bookmark#documents')
  assert.equal(page.url(), url + '/procurement/?ref=bookmark#documents')
  assert.equal(await page.locator('#documents').count(), 1)
  await page.goto(url + '/contact/?request=documents')
  assert.match(await page.inputValue('#message'), /prequalification/)
  await page.close()
  console.log('Form, video, topic filter and document flow passed')
}
try {
  await functionality()
  if (!process.argv.includes('--quick')) {
    await sizes(browser, 'chrome', widths)
    if (fs.existsSync(webkit.executablePath())) {
      const wk = await webkit.launch()
      try {
        await sizes(wk, 'webkit', [390, 1280])
      } finally {
        await wk.close()
      }
    }
  }
} finally {
  fs.writeFileSync('reports/browser.json', JSON.stringify({ runs, audits, issues }, null, 2))
  console.log('Samples', runs.length, 'issues', issues.length, issues.slice(0, 8))
  await browser.close()
  server.close()
}
assert.equal(issues.length, 0)
assert(
  !audits.some((a) => a.findings.some((f) => ['critical', 'serious'].includes(f[1]))),
  'High impact accessibility violation',
)
