import legacy from '../src/data/legacy.json' with { type: 'json' }
import assert from 'node:assert/strict'
export function aliases(urls) {
  const map = { ...legacy }
  for (const path of [...urls, ...Object.keys(legacy)]) {
    const target = legacy[path] || path
    if (path === '/404.html' || path.startsWith('/assets/') || path.endsWith('.xml')) continue
    const stem = path.replace(/\.html$|\/$/, '')
    const variants = stem ? [stem, stem + '/', stem + '.html', stem + '/index.html'] : ['/index.html']
    if (path.startsWith('/blog/posts/') && path.split('/')[3])
      variants.push(stem.replace('/blog/', '/') + '/', stem.replace('/blog/', '/'))
    for (const from of variants.flatMap((s) => [s, s.toLowerCase()]))
      if (!urls.includes(from) && !map[from]) map[from] = target
  }
  for (const [a, b] of Object.entries(map)) {
    assert(!urls.includes(a) && !map[b] && a !== b, 'Loop, collision or chain ' + a)
    assert(urls.includes(b) || b.startsWith('/assets/') || b === '/sitemap.xml', 'Invalid redirect ' + b)
  }
  return Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)))
}
