// Explicit, read-only production audit. Kept out of npm test and pull-request CI.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
import { csv } from '../scripts/csv.mjs'
const origin = 'https://www.kingsmobilewelding.com'
const { redirects } = JSON.parse(fs.readFileSync('reports/manifest.json'))
const baseline = JSON.parse(fs.readFileSync('reports/POST_LAUNCH_LIVE.json')).redirects
const keys = Object.keys(redirects)
const paths = [...new Set([...keys, ...Object.values(redirects)])]
const results = new Map()
const queue = paths.values()
async function inspect(path) {
  const url = new URL(path, origin)
  assert.equal(url.origin, origin)
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: path.startsWith('/assets/') ? 'HEAD' : 'GET',
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
        headers: { 'User-Agent': 'Kings Mobile Welding / legacy link check' },
      })
      await res.body?.cancel()
      if (res.status < 500 || attempt) return { status: res.status, location: res.headers.get('location') }
    } catch (error) {
      if (attempt) return { status: error.cause?.code || error.name }
    }
    await delay(1000)
  }
}
const first = await inspect(keys[0])
assert.equal(typeof first.status, 'number', 'Cannot reach production: ' + first.status)
await Promise.all(
  Array.from({ length: 5 }, async () => {
    for (const key of queue) {
      const result = await inspect(key)
      assert.notEqual(result.status, 429, 'Rate limited, stop audit')
      results.set(key, result)
      await delay(120)
    }
  }),
)
const rows = keys.map((key) => {
  const target = redirects[key]
  const { status, location } = results.get(key)
  const direct = status === 301 && location && new URL(location, origin + key).href === origin + target
  return [
    key,
    target,
    baseline[key]?.status,
    status,
    location || '',
    results.get(target).status,
    direct ? 'Yes' : 'No',
  ]
})
fs.mkdirSync('reports/final', { recursive: true })
fs.writeFileSync(
  'reports/final/live-redirects.csv',
  csv([
    [
      'Legacy path',
      'Intended destination',
      'Earlier status',
      'Live status',
      'Location',
      'Destination status',
      'Direct 301',
    ],
    ...rows,
  ]),
)
const tally = (i) =>
  Object.fromEntries(Object.entries(Object.groupBy(rows, (r) => r[i])).map(([k, v]) => [k, v.length]))
console.log({ mappings: rows.length, live: tally(3), destinations: tally(5), direct: tally(6) })
assert(rows.every((r) => typeof r[3] === 'number' && r[5] === 200))
