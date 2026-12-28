import fs from 'node:fs'
import assert from 'node:assert/strict'
import { launch } from './browser.mjs'
import { join, relative } from 'node:path'
import { load } from 'cheerio'
import { permanent } from '../scripts/routing.mjs'

const dir = process.argv[2]
const files = new Set(
  fs
    .readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((e) => e.isFile())
    .map((e) => '/' + relative(dir, join(e.parentPath, e.name)).replaceAll('\\', '/')),
)
const read = (key) => fs.readFileSync(join(dir, key))
const origin = 'https://www.kingsmobilewelding.com'
const { pages, redirects } = JSON.parse(fs.readFileSync('reports/manifest.json'))
const canonical = new Set(pages.map((p) => p.url))
const file = (p) => (p.endsWith('/') ? p + 'index.html' : p)
for (const p of pages) {
  const b = read(file(p.url)).toString()
  if (p.url != '/404.html') assert.equal(b, fs.readFileSync('dist' + file(p.url), 'utf8'), p.url)
  assert(!b.includes('Page moved | Kings Mobile Welding'))
}
const recovery = read('/404.html').toString()
for (const [from, to] of Object.entries(redirects)) {
  if (from.startsWith('/assets/') || from.endsWith('.xml')) {
    assert.deepEqual(read(from), read(to))
    continue
  }
  const variants = [file(from), file(from + '/'), from + '.html']
  const path = variants.find((p) => files.has(p))
  if (!path) {
    assert(recovery.includes(JSON.stringify(from) + ':' + JSON.stringify(to)), from)
    continue
  }
  if (path === file(to)) continue
  const $ = load(read(path).toString())
  assert.equal($('link[rel="canonical"]').attr('href'), origin + to, from)
  assert.equal($('meta[http-equiv="refresh"]').attr('content'), '0;url=' + to, from)
}
console.log(pages.length, 'canonical pages,', Object.keys(redirects).length, 'legacy mappings checked')
const browser = await launch()
try {
  const page = await browser.newPage()
  await page.route('**/*', async (route) => {
    const req = route.request(),
      url = new URL(req.url())
    if (url.origin !== origin || req.resourceType() !== 'document') return route.abort()
    const p = file(url.pathname)
    return route.fulfill({
      status: files.has(p) ? 200 : 404,
      body: read(files.has(p) ? p : '/404.html'),
      contentType: 'text/html',
    })
  })
  const slug = pages.find((p) => p.url.startsWith('/blog/posts/')).url.split('/')[3]
  for (const path of [
    '/contact.html?ref=book#quote',
    '/docs.html?ref=book#documents',
    '/posts/?slug=' + slug + '&ref=article',
    '/blog/posts.html?slug=' + slug + '&ref=article#main',
    '/posts/index.html?slug=' + slug + '&ref=article#main',
    ...Object.entries(JSON.parse(fs.readFileSync('reports/POST_LAUNCH_LIVE.json')).redirects)
      .filter(([, item]) => item.status === 404).map(([path]) => path + '?ref=case#main'),
    '/about/',
    '/areas.html',
    '/services/field-welding-services-commercial-construction/',
  ]) {
    const u = new URL(origin + path)
    const expected = origin + permanent(u, redirects, canonical) + u.hash
    await page.goto(origin + path, { waitUntil: 'commit' })
    await page.waitForURL(expected, { timeout: 5000 })
    if (path.startsWith('/contact'))
      assert.equal(await page.locator('form[action^="https://formspree.io/"]').count(), 1)
    console.log(path, 'OK')
  }
} finally {
  await browser.close()
}
