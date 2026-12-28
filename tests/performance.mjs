import { serve } from '../scripts/server.mjs'
import fs from 'node:fs'
import lighthouse from 'lighthouse'
import { createServer } from 'node:http'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
const legacy = new Map()
import { executablePath } from './browser.mjs'
import { chromium } from 'playwright'
const before = process.argv.includes('--before')
const base = before ? 'before' : 'after'
const dir = process.env.KMW_REVIEW_OUTPUT || 'reports/' + base
fs.mkdirSync(dir, { recursive: true })
let server,
  url = 'http://127.0.0.1:4173/'
if (before) {
  server = createServer((req, res) => {
    const file = decodeURIComponent(new URL(req.url, url).pathname)
    if (file.includes('..') || !/^\/(?:$|assets\/(?:img|video|css|js)\/)/.test(file)) {
      res.writeHead(404).end()
      return
    }
    const src = file === '/' ? 'index.html' : file.slice(1)
    try {
      if (!legacy.has(src))
        legacy.set(
          src,
          execFileSync('git', ['show', 'kmw-before-site-rebuild:' + src], {
            maxBuffer: 64000000,
            stdio: ['ignore', 'pipe', 'ignore'],
          }),
        )
    } catch {
      res.writeHead(404).end()
      return
    }
    const ext = path.extname(src).slice(1).toLowerCase()
    res.setHeader(
      'content-type',
      { html: 'text/html', js: 'text/javascript', css: 'text/css', mp4: 'video/mp4', svg: 'image/svg+xml' }[
        ext
      ] || 'image/' + ext,
    )
    res.end(legacy.get(src))
  }).listen(4174, '127.0.0.1')
  url = 'http://127.0.0.1:4174/'
}
if (!before) {
  server = serve(4181, process.env.KMW_REVIEW_BUILD || 'dist')
  url = 'http://127.0.0.1:4181/'
}
let browser = await chromium.launch({ executablePath, args: ['--remote-debugging-port=9281'] })
try {
  for (let desktop of [true, false]) {
    const suffix = desktop ? 'desktop' : 'mobile'
    const page = await browser.newPage({
      viewport: desktop ? { width: 1440, height: 980 } : { width: 390, height: 844 },
      isMobile: !desktop,
      hasTouch: !desktop,
    })
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1300)
    // Capture lazy sections after a real scroll, independently of the cold Lighthouse run.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += Math.floor(innerHeight * 0.75)) {
        scrollTo(0, y)
        await new Promise((r) => setTimeout(r, 65))
      }
      await Promise.allSettled([...document.images].map((img) => img.decode()))
      scrollTo(0, 0)
    })
    await page.waitForTimeout(400)
    await page.screenshot({
      path: dir + '/' + suffix + '.jpg',
      quality: 88,
      fullPage: true,
      timeout: 18000,
    })
    await page.close()
    if (process.argv.includes('--screenshots')) continue
    let settings = desktop
      ? {
          formFactor: 'desktop',
          screenEmulation: {
            mobile: false,
            width: 1350,
            height: 940,
            deviceScaleFactor: 1,
            disabled: false,
          },
          throttling: {
            rttMs: 40,
            throughputKbps: 10240,
            cpuSlowdownMultiplier: 1,
            requestLatencyMs: 0,
            downloadThroughputKbps: 0,
            uploadThroughputKbps: 0,
          },
        }
      : {}
    const { lhr } = await lighthouse(url, {
      port: 9281,
      logLevel: 'error',
      output: 'json',
      onlyCategories: ['performance', 'accessibility', 'seo', 'best-practices'],
      ...settings,
    })
    const data = {
      version: lhr.lighthouseVersion,
      scores: Object.fromEntries(
        Object.entries(lhr.categories).map(([k, v]) => [k, Math.round(v.score * 100)]),
      ),
      metrics: Object.fromEntries(
        [
          'largest-contentful-paint',
          'total-blocking-time',
          'cumulative-layout-shift',
          'total-byte-weight',
          'first-contentful-paint',
        ].map((k) => [k, lhr.audits[k].numericValue]),
      ),
      issues: Object.keys(lhr.audits).filter(
        (k) => lhr.audits[k].score !== null && lhr.audits[k].score < 0.9,
      ),
      warnings: lhr.runWarnings,
    }
    console.log(suffix, data)
    fs.writeFileSync(dir + '/' + suffix + '.json', JSON.stringify(data, null, 2))
  }
} finally {
  await browser.close()
  server?.close()
}
