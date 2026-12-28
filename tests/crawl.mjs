import edge from '../scripts/edge.mjs'
import { serve } from '../scripts/server.mjs'
import { load } from 'cheerio'
import fs from 'node:fs'
import { csv } from '../scripts/csv.mjs'
import { co, tel, mail } from '../src/content.mjs'
import assert from 'node:assert/strict'
import { XMLValidator } from 'fast-xml-parser'
import { parse } from 'yaml'
const { pages, redirects } = JSON.parse(fs.readFileSync('reports/manifest.json'))
const external = fs.existsSync('reports/external.json')
  ? JSON.parse(fs.readFileSync('reports/external.json'))
  : {}
const server = serve(4197),
  origin = 'http://127.0.0.1:4197'
const rows = [
  [
    'Source page',
    'Destination',
    'Link type',
    'Response status',
    'Final URL',
    'Problem',
    'Resolution',
    'Verification result',
  ],
]
const errors = [],
  cache = new Map(),
  documents = new Map(),
  titles = new Set(),
  desc = new Set(),
  routes = new Map(),
  queue = []
const check = (value, msg) => {
  if (!value) errors.push(msg)
}
const report = (src, dst, type, status, final, problem = '', resolution = '', result = 'Pass') =>
  rows.push([src, dst, type, status, final, problem, resolution, result])
async function fetchOnce(path) {
  if (!cache.has(path))
    cache.set(
      path,
      (async () => {
        const res = await fetch(origin + path, { redirect: 'manual' })
        const buffer = Buffer.from(await res.arrayBuffer())
        const type = res.headers.get('Content-Type')
        const body = type?.includes('text') || type?.includes('xml') ? buffer.toString() : ''
        if (res.ok) {
          check(buffer.length > 0, 'Empty ' + path)
          if (type?.includes('pdf')) check(buffer.subarray(0, 4).toString() === '%PDF', 'Bad PDF')
          if (type?.includes('image/') || type?.includes('video/'))
            check(buffer.length > 80 && !body.includes('<html'), 'Bad media ' + path)
        }
        return { status: res.status, location: res.headers.get('location'), body, type }
      })(),
    )
  return cache.get(path)
}
function add(source, dest, kind) {
  if (!dest || dest === '#' || /^(javascript|http):/i.test(dest)) {
    errors.push('Bad URL ' + source + ' ' + dest)
    return
  }
  if (/^(tel|mailto):/.test(dest)) {
    check([tel, mail].includes(dest), dest)
    return report(source, dest, kind, 'scheme', dest, '', 'Verified company data')
  }
  const u = new URL(dest, co.url + source)
  if (u.origin !== co.url) {
    if (kind === 'form') {
      check(dest === co.form, 'Unexpected form ' + dest)
      report(source, dest, kind, 'Mock', dest, '', 'See browser test', 'No live submission')
      return
    }
    const r = external[dest]
    report(
      source,
      dest,
      kind,
      r?.status || 'Not queried',
      r?.final || dest,
      r?.note || 'External',
      '',
      r?.status === 200 ? 'Reachable' : 'Review',
    )
    return
  }
  const path = decodeURIComponent(u.pathname)
  if (['nav', 'a', 'footer', 'header'].includes(kind) && routes.has(source)) routes.get(source).add(path)
  queue.push(async () => {
    const { status, type } = await fetchOnce(path)
    const bad =
      (status !== 200 && !(path === '/404.html' && source === path && u.hash)) ||
      (u.hash && !documents.get(path)?.has(decodeURIComponent(u.hash.slice(1)))) ||
      (kind === 'img' && !type?.startsWith('image/'))
    check(!bad, source + ' -> ' + dest + ' ' + status)
    report(
      source,
      dest,
      kind,
      status,
      path + u.search + u.hash,
      bad ? 'Status, media or fragment mismatch' : '',
      '',
      bad ? 'Fail' : 'Pass',
    )
  })
}
try {
  const xml = (await fetchOnce('/sitemap.xml')).body
  assert.equal(XMLValidator.validate(xml), true)
  const map = load(xml, { xml: true }),
    urls = map('loc')
      .map((i, e) => map(e).text())
      .get()
  assert.deepEqual(
    urls.sort(),
    pages
      .filter((p) => !p.noindex)
      .map((p) => co.url + p.url)
      .sort(),
  )
  check((await fetchOnce('/robots.txt')).body.includes('Sitemap: ' + co.url + '/sitemap.xml'), 'robots')
  const contentSet = new Set()
  for (const p of pages) {
    const { body, status } = await fetchOnce(p.url)
    const $ = load(body),
      url = co.url + p.url
    routes.set(p.url, new Set())
    documents.set(
      p.url,
      new Set(
        $('[id]')
          .map((i, e) => e.attribs.id)
          .get(),
      ),
    )
    const title = $('title').text(),
      meta = $('meta[name=description]').attr('content')
    check(title && meta && !titles.has(title) && !desc.has(meta), p.url + ' missing or duplicate metadata')
    titles.add(title)
    desc.add(meta)
    check(
      status === (p.url === '/404.html' ? 404 : 200) &&
        $('h1').length === 1 &&
        $('h1').text().replace(/\s+/g, '').toLowerCase() === p.title.replace(/\s+/g, '').toLowerCase(),
      'Unexpected response ' + p.url,
    )
    const text = $('main').text().replace(/\s+/g, ' ').trim()
    check(
      !contentSet.has(text) && (p.noindex || !/page not found/i.test(text)) && text.length > 60,
      'Duplicate or soft 404 ' + p.url,
    )
    contentSet.add(text)
    check(
      $('style,[style],img:not([alt]),img:not([width]),img:not([height]),a:not([href])').length === 0,
      p.url + ' style or tag',
    )
    check($('header .brand,footer .brand,#primary').length === 3, p.url + ' components')
    check(
      $('link[rel=canonical]').length === 1 &&
        $('link[rel=canonical]').attr('href') === url &&
        $('meta[property="og:url"]').attr('content') === url,
      'Canonical ' + url,
    )
    check(!!p.noindex === ($('meta[name=robots]').attr('content') === 'noindex'), 'indexability ' + p.url)
    const schema = JSON.parse($('script[type="application/ld+json"]').text())
    const graph = schema['@graph']
    check(
      schema['@context'] === 'https://schema.org' &&
        graph[0].email === co.email &&
        graph[2].url === url &&
        graph[0].telephone === co.phone,
      p.url + ' schema',
    )
    if (p.url !== '/')
      check(
        graph.find((g) => g['@type'] === 'BreadcrumbList')?.itemListElement.at(-1).item === url,
        p.url + ' breadcrumbs',
      )
    if (p.type === 'services') check(graph.at(-1)['@type'] === 'Service', 'Missing service')
    if (['projects', 'guides', 'blog'].includes(p.type))
      check(graph.at(-1)['@type'] === 'Article', 'Missing article')
    const socialImage = $('meta[property="og:image"]').attr('content')
    if (socialImage || p.url === '/') add(p.url, socialImage, 'og:image')
    $('a,form,img,source,link,script[src],video[src]').each((i, e) => {
      const el = $(e)
      if (el.attr('srcset'))
        for (let q of el.attr('srcset').split(',')) add(p.url, q.trim().split(' ')[0], 'img')
      if (e.name === 'source' && !el.attr('src')) return
      if (el.attr('rel') === 'canonical' && p.noindex) return
      const kind =
        el.closest('header').length && e.name === 'a'
          ? 'header'
          : el.closest('footer').length && e.name === 'a'
            ? 'footer'
            : e.name
      add(p.url, el.attr('href') || el.attr('src') || el.attr('action'), kind)
    })
    report(
      p.url,
      p.url,
      'response',
      status,
      p.url,
      '',
      status === 404 ? 'Intentional error page' : 'Expected heading and unique body',
    )
  }
  for (const file of fs.readdirSync('dist', { recursive: true })) {
    const path = '/' + file.replaceAll('\\', '/')
    check(!/(\.bak|KMW-W9|KMW-COI|\.md$|\.csv$|\.env|^\/reports\/)/i.test(path), 'Nonpublic ' + path)
    if (!fs.statSync('dist/' + file).isFile() || path.endsWith('.html') || path === '/.nojekyll') continue
    add('/', path, 'file')
    if (path.endsWith('.css'))
      for (const match of fs.readFileSync('dist/' + file, 'utf8').matchAll(/url\(([^)]+)\)/g))
        add(path, match[1], 'font')
  }
  const cms = parse((await fetchOnce('/blog/admin/config.yml')).body)
  check(
    cms.backend.repo === 'AmexClawBack/AmexClawBack.github.io' &&
      cms.backend.name === 'github' &&
      cms.backend.branch === 'main' &&
      cms.backend.base_url.startsWith('https://sveltia-cms-auth.'),
    'CMS config',
  )
  add('/blog/admin/', load((await fetchOnce('/blog/admin/')).body)('script').attr('src'), 'CMS')
  add('/', 'https://www.googletagmanager.com/gtag/js?id=' + co.analytics, 'GA4')
  for (const [from, to] of Object.entries(redirects)) {
    queue.push(async () => {
      const res = await fetchOnce(from),
        target = await fetchOnce(to)
      const workerResponse = await edge.fetch(new Request(co.url + from + '?ref=check'))
      const head = await edge.fetch(new Request(co.url + from + '?ref=head&ref=a%2Bb', { method: 'HEAD' }))
      const pass =
        head.status === 301 && head.headers.get('location') === co.url + to + '?ref=head&ref=a%2Bb' &&
        workerResponse.status === 301 &&
        workerResponse.headers.get('location') === co.url + to + '?ref=check' &&
        res.status === 301 &&
        res.location === to &&
        target.status === 200 &&
        !redirects[to]
      check(pass, from + ' redirect to ' + to + ' failed')
      report(
        from,
        to,
        'redirect',
        res.status,
        res.location,
        '',
        pass ? 'Direct to 200' : 'Inspect mapping',
        pass ? 'Pass' : 'Fail',
      )
    })
  }
  const legacySlug = pages.find((p) => p.type === 'blog').url
  for (const prefix of ['/posts', '/blog/posts']) {
    for (const suffix of ['', '/', '.html', '/index.html']) {
      const alias = prefix + suffix + '?slug=' + legacySlug.split('/')[3] + '&ref=legacy'
      const params = await fetchOnce(alias)
      const worker = await edge.fetch(new Request(co.url + alias))
      check(params.location === legacySlug + '?ref=legacy' && worker.headers.get('location') === co.url + params.location, 'Legacy query ' + alias)
    }
  }
  for (const path of [
    '/missing-page-demo/',
    '/blog/404.html',
    '/assets/docs/KMW-COI.pdf',
    '/assets/docs/KMW-W9.pdf',
    '/README.md',
    '/reports/manifest.json',
    '/Services/WRONG/',
  ]) {
    const { status, body } = await fetchOnce(path)
    check(status === 404 && body.includes('Page Not Found'), '404 test ' + path)
    report('Local negative test', path, 'excluded', status, path, '', 'Expected 404')
  }
  const discovered = new Map([['/', 0]])
  for (const [source, depth] of discovered)
    for (const next of routes.get(source) || [])
      if (!discovered.has(next) && routes.has(next)) discovered.set(next, depth + 1)
  for (const p of pages) if (!p.noindex) check(discovered.has(p.url), 'Orphan ' + p.url)
  fs.writeFileSync(
    'reports/INTERNAL_LINKS.csv',
    csv([
      ['Path', 'Depth from home', 'Referring pages', 'Outgoing destinations'],
      ...pages.map((p) => [
        p.url,
        discovered.get(p.url) ?? 'excluded',
        [...routes.values()].filter((links) => links.has(p.url)).length,
        routes.get(p.url).size,
      ]),
    ]),
  )
  await Promise.all(
    Array.from({ length: 12 }, async () => {
      while (queue.length) await queue.pop()()
    }),
  )
  fs.writeFileSync(
    'LINK_CHECK_REPORT.csv',
    csv([rows[0], ...rows.slice(1).sort((a, b) => a.join().localeCompare(b.join()))]),
  )
  console.log(
    {
      pages: pages.length,
      sitemap: urls.length,
      requests: cache.size,
      records: rows.length - 1,
      maxDepth: Math.max(...discovered.values()),
      errors: errors.length,
    },
    errors.slice(0, 10),
  )
  assert(!errors.length)
} finally {
  server.close()
}
