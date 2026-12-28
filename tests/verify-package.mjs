// Verify the whole candidate package, including files no page links to.
import fs from 'node:fs'
import { join, relative } from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import manifest from '../reports/manifest.json' with { type: 'json' }
const { redirects } = manifest
const root = process.argv[2]
assert(root, 'Pass the exact output folder printed by scripts/package-pages.mjs')
const list = (dir) =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => !e.isDirectory())
    .map((e) => {
      assert(e.isFile(), 'Unexpected link or special file')
      return relative(dir, join(e.parentPath, e.name)).replaceAll('\\', '/')
    })
    .sort()
const assets = new Set(list('dist'))
const accepted = new Set([
  ...assets,
  '.github/workflows/sync-feed.yml',
  ...Object.keys(redirects).map((u) => u.slice(1) + (u.endsWith('/') ? 'index.html' : '')),
])
const files = list(root)
const shipped = new Set(files)
const digest = createHash('sha256')
const preserved = ['CNAME', '.nojekyll', 'assets/feed.xml', '.github/workflows/sync-feed.yml']
const pdf = 'assets/docs/KMW_Capabilities_Statement.pdf'
for (const file of assets) assert(shipped.has(file), 'Omitted build output ' + file)
for (const file of preserved) assert(shipped.has(file), 'Missing hosting file ' + file)
for (const file of files) {
  assert(accepted.has(file), 'Unexpected package entry ' + file)
  assert(
    !/(^|\/)(reports|src|scripts|tests|node_modules|\.git|\.work|\.cache)(\/|$)|\.bak|(?:COI|W-?9)\b|\.(md|csv|env|docx?|xlsx?|pem|mjs|map|zip|key|log|tar|jsonc)$/i.test(
      file,
    ),
    file,
  )
  const bytes = fs.readFileSync(join(root, file))
  assert(bytes.length || file === '.nojekyll', 'Empty file ' + file)
  if (/\.pdf$/i.test(file)) {
    assert([pdf, 'assets/docs/KMW-Capabilities.pdf'].includes(file), file)
    assert(bytes.equals(fs.readFileSync(join('dist', pdf))), 'Unexpected PDF contents')
  }
  if (preserved.includes(file)) {
    assert(bytes.equals(execFileSync('git', ['show', 'origin/main:' + file], { maxBuffer: 16000000 })), file)
  } else if (file === '404.html') {
    const clean = bytes.toString().replace(/<script>\{const a=.*?<\/script><\/head>/, '</head>')
    assert.equal(clean, fs.readFileSync('dist/404.html', 'utf8'))
  } else if (assets.has(file)) {
    assert(bytes.equals(fs.readFileSync(join('dist', file))), file)
  }
  digest.update(file + '\0').update(createHash('sha256').update(bytes).digest())
}
console.log({ dist: assets.size, packageFiles: files.length, packageDigest: digest.digest('hex') })
