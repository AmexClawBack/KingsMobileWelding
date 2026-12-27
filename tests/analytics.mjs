import { launch } from './browser.mjs'
import { serve } from '../scripts/server.mjs'
import assert from 'node:assert/strict'
import { co } from '../src/content.mjs'
const server = serve(4196)
const browser = await launch()
const page = await browser.newPage({ serviceWorkers: 'block' })
try {
  // Simulate the production origin without contacting either the site or Google.
  const calls = []
  const outbound = []
  await page.route('**/*', async (route) => {
    const req = route.request(),
      u = new URL(req.url())
    if (req.url() === co.form)
      return route.fulfill({ json: { ok: true }, headers: { 'access-control-allow-origin': '*' } })
    if (u.hostname === 'www.googletagmanager.com') {
      calls.push(req.url())
      return route.fulfill({ contentType: 'text/javascript', body: '' })
    }
    if (u.origin !== co.url) {
      outbound.push(u.hostname)
      return route.abort()
    }
    const response = await page.request.get('http://127.0.0.1:4196' + u.pathname + u.search)
    return route.fulfill({
      status: response.status(),
      body: await response.body(),
      contentType: response.headers()['content-type'],
    })
  })
  await page.goto(co.url + '/contact/')
  assert(calls[0].includes(co.analytics))
  await page.evaluate(() => {
    document.addEventListener('click', (e) => {
      if (e.target.closest('a')) e.preventDefault()
    })
    for (const prefix of ['tel:', 'mailto:', '/assets/docs/'])
      document.querySelector('a[href^="' + prefix + '"]').click()
    sessionStorage.setItem('audit', '[]')
    const old = window.measure
    window.measure = (e) => {
      old(e)
      sessionStorage.setItem('audit', JSON.stringify(window.dataLayer.map((a) => [...a])))
    }
  })
  await page.fill('#name', 'Local Only')
  await page.fill('#email', 'analytics-test@example.com')
  await page.fill('#message', 'PRIVATE-MOCK-DETAILS')
  await page.locator('form button').click()
  await page.waitForURL('**/quote-request-received/', { timeout: 8000 })
  const entries = await page.evaluate(() => JSON.parse(sessionStorage.getItem('audit')))
  const events = entries.filter((e) => e[0] === 'event').map((e) => e[1])
  assert.deepEqual(events, ['phone_click', 'email_click', 'capability_download', 'generate_lead'])
  assert(!/Local Only|analytics-test|PRIVATE-MOCK/.test(JSON.stringify(entries)))
  assert.deepEqual(outbound, [])
  console.log('Mock-only GA4 events verified', events)
} finally {
  await browser.close()
  server.close()
}
