import fs from 'node:fs'
import { dirname } from 'node:path'
import { createHash } from 'node:crypto'
import { render } from '../src/layouts/base.mjs'
import { guides } from '../src/layouts/details.mjs'
import { co, all, blog } from '../src/content.mjs'
import { esc } from '../src/components/shared.mjs'
import { images } from './images.mjs'
import { aliases } from './redirects.mjs'
import { csv } from './csv.mjs'
import { assignPhotos, photoStyles } from '../src/photos.mjs'
import { checkPhotos } from './check-photos.mjs'
const output = (url, data) => {
  const file = 'dist' + url + (url.endsWith('/') ? 'index.html' : '')
  fs.mkdirSync(dirname(file), { recursive: true })
  fs.writeFileSync(file, data)
}
const sources = [...all, ...guides]
const urls = sources.map((p) => p.url)
const redirects = aliases(urls)
fs.rmSync('dist', { recursive: true, force: true })
for (const path of fs.readdirSync('public', { recursive: true }))
  if (
    /\.bak|(?:COI|W-?9)\b|\.(?:md|csv|env|docx?|xlsx?|pem)$/i.test(path) ||
    (/\.pdf$/i.test(path) && !path.endsWith('KMW_Capabilities_Statement.pdf'))
  )
    throw Error('Unapproved public file ' + path)
fs.cpSync('public', 'dist', { recursive: true })
for (const file of ['CNAME', '.nojekyll']) fs.copyFileSync(file, 'dist/' + file)
for (const [name, weights] of [
  ['teko', [700]],
  ['barlow-semi-condensed', [500, 700]],
]) {
  const base = 'node_modules/@fontsource/' + name + '/'
  fs.copyFileSync(base + 'LICENSE', 'dist/assets/' + name + '-LICENSE.txt')
  for (const w of weights)
    fs.copyFileSync(
      base + 'files/' + name + '-latin-' + w + '-normal.woff2',
      'dist/assets/' + name + '-' + w + '.woff2',
    )
}
const css = fs
  .readFileSync('src/styles/global.css', 'utf8')
  .replace(/@import ['"](.+?)['"];/g, (_, f) => fs.readFileSync('src/styles/' + f, 'utf8')) + '\n' + photoStyles()
output('/assets/site.css', css)
fs.cpSync('src/scripts', 'dist/assets', { recursive: true })
const v = createHash('sha256')
  .update(
    css +
      fs
        .readdirSync('src/scripts')
        .map((f) => fs.readFileSync('src/scripts/' + f))
        .join(''),
  )
  .digest('hex')
  .slice(0, 10)
const pages = assignPhotos(sources, await images())
for (const page of pages) output(page.url, render(page, v))
output(
  '/sitemap.xml',
  `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .filter((p) => !p.noindex)
  .map((p) => '<url><loc>' + co.url + p.url + '</loc></url>')
  .join('\n')}
</urlset>`,
)
output('/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + co.url + '/sitemap.xml\n')
const feed = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>${esc(co.brand)}</title><description>Field welding articles</description><link>${co.url}/blog/</link>${blog.map((p) => `<item><title>${esc(p.title)}</title><link>${co.url + p.url}</link><description>${esc(p.intro)}</description></item>`).join('')}</channel></rss>`
output('/blog/feed.xml', feed)
output('/assets/feed.xml', feed)
output(
  '/blog/sw.min.js',
  "self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()))",
)
fs.mkdirSync('reports', { recursive: true })
fs.writeFileSync(
  'reports/manifest.json',
  JSON.stringify(
    {
      pages: pages.map(({ url, type, title, noindex = false }) => ({ url, type, title, noindex })),
      redirects,
    },
    null,
    2,
  ),
)
fs.writeFileSync(
  'REDIRECT_MAP.csv',
  csv([
    ['Existing URL', 'Redirect destination', 'Status'],
    ...Object.entries(redirects).map(([a, b]) => [a, b, 301]),
  ]),
)
await checkPhotos({ allowMissing: true })
console.log(pages.length + ' pages, ' + Object.keys(redirects).length + ' permanent redirects.')
