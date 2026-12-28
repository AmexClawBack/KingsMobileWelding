import fs from 'node:fs'
import { permanent } from './routing.mjs'
import path from 'node:path'
import http from 'node:http'
import { gzipSync } from 'node:zlib'
const mime = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  yml: 'text/yaml',
  json: 'application/json',
  xml: 'application/xml',
  txt: 'text/plain',
  avif: 'image/avif',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  png: 'image/png',
  ico: 'image/x-icon',
  woff2: 'font/woff2',
  pdf: 'application/pdf',
  mp4: 'video/mp4',
}
export function serve(port = 4173, root = 'dist') {
  const { redirects, pages } = JSON.parse(fs.readFileSync('reports/manifest.json'))
  const urls = new Set(pages.map((p) => p.url))
  const files = new Set(fs.readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/')))
  const server = http.createServer((req, res) => {
    try {
      let url = new URL(req.url, 'http://localhost')
      const key = decodeURIComponent(url.pathname)
      if (!['HEAD', 'GET'].includes(req.method)) return res.writeHead(405).end()
      const redirect = permanent(url, redirects, urls)
      if (redirect) return res.writeHead(301, { location: redirect }).end()
      let file = key.slice(1) + (key.endsWith('/') ? 'index.html' : '')
      let exists = files.has(file) && !file.includes('..') && fs.statSync(path.join(root, file)).isFile()
      if (!exists) file = '404.html'
      const type = file.split('.').at(-1)
      res.statusCode = exists && file !== '404.html' ? 200 : 404
      res.setHeader('content-type', mime[type] || 'application/octet-stream')
      res.setHeader(
        'cache-control',
        /^(woff2|css|js|mp4|webp|avif|png|svg)$/.test(type) ? 'public,max-age=604800' : 'no-cache',
      )
      const target = path.join(root, file)
      if (type === 'mp4') {
        const size = fs.statSync(target).size
        const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
        const start = Number(range?.[1] || 0),
          end = Math.min(Number(range?.[2] || size - 1), size - 1)
        if (start > end) return res.writeHead(416).end()
        res.setHeader('accept-ranges', 'bytes')
        if (range) {
          res.statusCode = 206
          res.setHeader('content-range', 'bytes ' + start + '-' + end + '/' + size)
        }
        res.setHeader('content-length', end - start + 1)
        if (req.method === 'HEAD') return res.end()
        return fs.createReadStream(target, { start, end }).pipe(res)
      }
      let body = fs.readFileSync(target)
      if (
        ['html', 'js', 'xml', 'css', 'svg'].includes(type) &&
        req.headers['accept-encoding']?.includes('gzip')
      ) {
        body = gzipSync(body)
        res.setHeader('content-encoding', 'gzip')
        res.setHeader('vary', 'Accept-Encoding')
      }
      res.setHeader('content-length', body.length)
      res.end(req.method === 'HEAD' ? undefined : body)
    } catch {
      res.writeHead(400).end()
    }
  })
  return server.listen(port, '127.0.0.1')
}
if (process.argv[1] && path.basename(process.argv[1]) === 'server.mjs') {
  const port = Number(process.env.PORT || 4173)
  serve(port)
  console.log('Preview http://127.0.0.1:' + port)
}
