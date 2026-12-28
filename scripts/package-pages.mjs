// Package an existing clean build for branch-based GitHub Pages. No Git writes or pushes.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, relative } from 'node:path'
import { XMLValidator } from 'fast-xml-parser'
import { checkPhotos } from './check-photos.mjs'

await checkPhotos()
const read = (path) => fs.readFileSync(path, 'utf8')
const { pages, redirects } = JSON.parse(read('reports/manifest.json'))
const cname = fs.readFileSync('dist/CNAME')
const origin = 'https://' + cname.toString(cname[0] === 255 ? 'utf16le' : 'utf8').trim()
assert.equal(origin, 'https://www.kingsmobilewelding.com')
assert.equal(read('dist/robots.txt').includes('Allow: /'), true)
assert.equal(read('dist/index.html').includes('noindex'), false)
const files = new Map()
const folded = new Map()
const fallback = {}
function put(path, bytes) {
  assert.match(path, /^\/[a-zA-Z0-9_.() /-]+$/)
  assert(!path.includes('..') && !path.includes('//'), path)
  assert(!folded.has(path.toLowerCase()), 'Filename collision ' + path)
  folded.set(path.toLowerCase(), path)
  files.set(path, bytes)
}
for (const file of fs.readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (file.isDirectory()) continue
  assert(file.isFile())
  const filePath = join(file.parentPath, file.name)
  const path = '/' + relative('dist', filePath).replaceAll('\\', '/')
  assert(!/\.bak|(?:COI|W-?9)\b|\.(?:md|csv|env|docx?|xlsx?|pem|mjs|map)$/i.test(path), path)
  if (/\.pdf$/i.test(path)) assert.equal(path, '/assets/docs/KMW_Capabilities_Statement.pdf')
  put(path, fs.readFileSync(filePath))
}
const asFile = (url) => (url.endsWith('/') ? url + 'index.html' : url)
for (const { url } of pages) assert(files.has(asFile(url)), url)
const posts = {}
for (const path of [...pages.map((p) => p.url), ...Object.keys(redirects)]) {
  const slug = path.match(/^\/blog\/posts\/([a-z0-9-]+)\/$/)?.[1]
  if (slug) posts[slug] = redirects[path] || path
}
function shortcut(target, lookup) {
  assert.match(target, /^\/[\w./-]+$/)
  const resolvePost = lookup
    ? `const posts=${JSON.stringify(posts)},s=q.get("slug");if(Object.hasOwn(posts,s)){t=posts[s];q.delete("slug")}`
    : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Page moved | Kings Mobile Welding</title>
<link rel="canonical" href="${origin}${target}">
<script>let t=${JSON.stringify(target)},q=new URLSearchParams(location.search);${resolvePost}location.replace(t+(q.size?"?"+q:"")+location.hash)</script>
<meta http-equiv="refresh" content="0;url=${target}"></head>
<body><a href="${target}">Continue to Kings Mobile Welding</a></body></html>`
}
// Serve real documents first. Directory URLs, /index.html and clean filenames
// can refer to a single physical file. Never overwrite a canonical document.
for (const [from, to] of Object.entries(redirects)) {
  assert(files.has(asFile(to)), to)
  if (from.startsWith('/assets/') || from === '/blog/sitemap.xml') {
    put(from, files.get(asFile(to)))
    continue
  }
  if (!from.endsWith('/') && !from.endsWith('.html')) {
    assert(
      [from + '/', from + '.html'].some((v) => v === to || redirects[v] === to),
      from,
    )
    continue
  }
  const path = asFile(from)
  if (path === asFile(to) || files.has(path)) continue
  if (folded.has(path.toLowerCase())) {
    // A second case-only filename would break Windows checkouts.
    fallback[from] = to
    if (from.endsWith('/')) fallback[from.slice(0, -1)] = to
    continue
  }
  const lookup = /^\/(?:blog\/)?posts(?:\.html|\/index\.html)$/.test(path)
  put(path, shortcut(to, lookup))
}
const recovery = `<script>{const a=${JSON.stringify(fallback)},p=location.pathname;if(Object.hasOwn(a,p))location.replace(a[p]+location.search+location.hash)}</script>`
files.set(
  '/404.html',
  files
    .get('/404.html')
    .toString()
    .replace('</head>', recovery + '</head>'),
)
assert(files.get('/404.html').includes(recovery))
// Keep the existing sync job and its managed feed intact. The redesigned site
// publishes its own current article feed at /blog/feed.xml.
const previous = (file) => execFileSync('git', ['show', 'origin/main:' + file])
for (const path of ['CNAME', '.nojekyll']) assert(files.get('/' + path).equals(previous(path)))
const feed = previous('assets/feed.xml')
assert.equal(XMLValidator.validate(feed.toString()), true)
files.set('/assets/feed.xml', feed)
put('/.github/workflows/sync-feed.yml', previous('.github/workflows/sync-feed.yml'))
fs.mkdirSync('.work', { recursive: true })
const folder = fs.mkdtempSync('.work/pages-')
for (const [path, bytes] of files) {
  const dest = join(folder, path)
  fs.mkdirSync(join(dest, '..'), { recursive: true })
  fs.writeFileSync(dest, bytes, { flag: 'wx' })
}
console.log({ folder, files: files.size, pages: pages.length, caseFallbacks: Object.keys(fallback).length })
