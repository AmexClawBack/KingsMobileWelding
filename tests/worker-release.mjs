import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
const { Miniflare, convertV4MiniflareOptions } = createRequire(import.meta.url)(
  '../.work/redirect-tool/node_modules/miniflare',
)
const manifest = JSON.parse(fs.readFileSync('reports/manifest.json'))
const cfg = JSON.parse(fs.readFileSync('wrangler.redirects.jsonc'))
const origin = 'https://www.kingsmobilewelding.com'
// The optional Wrangler dry run supplies the bundle. All subrequests terminate here.
const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    scriptPath: '.work/worker-dry-run/edge.js',
    compatibilityDate: cfg.compatibility_date,
    outboundService: async (req) =>
      new Response(null, { status: 204, headers: { 'x-local-origin': req.method } }),
  }),
)
const q = '?ref=one&ref=two%2Bthree'
try {
  let n = 0
  for (const [from, to] of Object.entries(manifest.redirects))
    for (const method of ['GET', 'HEAD']) {
      const r = await mf.dispatchFetch(origin + from + q, { method, redirect: 'manual' })
      assert.equal(r.status, 301, method + ' ' + from)
      assert.equal(r.headers.get('location'), origin + to + q)
      n++
    }
  for (const { url } of [...manifest.pages, { url: '/does-not-exist/' }]) {
    const r = await mf.dispatchFetch(origin + url, { redirect: 'manual' })
    assert.equal(r.headers.get('x-local-origin'), 'GET', url)
  }
  for (const method of ['POST', 'PUT', 'OPTIONS']) {
    const r = await mf.dispatchFetch(origin + '/about/', { method, redirect: 'manual' })
    assert.equal(r.headers.get('x-local-origin'), method)
  }
  console.log(
    n,
    'redirect responses and',
    manifest.pages.length + 4,
    'pass-through cases passed in bundled Worker',
  )
} finally {
  await mf.dispose()
}
