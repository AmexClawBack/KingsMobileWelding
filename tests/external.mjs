import fs from 'node:fs'
import { co } from '../src/content.mjs'
import { guides } from '../src/layouts/details.mjs'
const targets = [
  ...Object.values(co.social),
  ...guides.map((g) => g.source),
  'https://unpkg.com/@sveltia/cms/dist/sveltia-cms.js',
  'https://www.googletagmanager.com/gtag/js?id=' + co.analytics,
]
let results = {}
for (const url of targets) {
  try {
    let response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) })
    if (!response.ok) {
      response = await fetch(url, { signal: AbortSignal.timeout(12000) })
      await response.body?.cancel()
    }
    const { status, ok } = response
    results[url] = {
      status,
      final: response.url.split('?')[0],
      note: ok
        ? 'HTTP reachability only'
        : [404, 410].includes(status)
          ? 'Check target'
          : 'Access limited or temporary failure',
    }
  } catch (error) {
    results[url] = { status: 'unavailable', final: url, note: error.cause?.code || error.name }
  }
}
console.log(results)
fs.writeFileSync('reports/external.json', JSON.stringify(results, null, 2))
