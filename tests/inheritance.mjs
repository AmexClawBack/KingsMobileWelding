import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import { join } from 'node:path'
import { load } from 'cheerio'
import { read } from '../src/content.mjs'
const cases = read('reports/manifest.json').pages
const result = {}
const dir = fs.mkdtempSync('.work-inheritance-')
try {
  for (const name of [
    'src',
    'scripts',
    'public',
    'CNAME',
    '.nojekyll',
    'package.json',
    'node_modules/@fontsource',
  ])
    fs.cpSync(name, join(dir, name), { recursive: true })
  const edit = (file, fn) => {
    const path = join(dir, file),
      old = fs.readFileSync(path, 'utf8'),
      newValue = fn(old)
    assert.notEqual(newValue, old)
    fs.writeFileSync(path, newValue)
  }
  const data = (file, fn) =>
    edit('src/data/' + file + '.json', (text) => {
      let value = JSON.parse(text)
      fn(value)
      return JSON.stringify(value)
    })
  data('navigation', (v) => {
    v.main[2][0] = 'Test portfolio'
  })
  data('company', (v) => {
    v.phone = '555-555-1234'
    v.email = 'verify@example.test'
  })
  edit('src/components/header.mjs', (t) => t.replace('<header>', '<header data-check="header">'))
  edit('src/components/footer.mjs', (t) => t.replace('<footer>', '<footer data-check="footer">'))
  edit('src/styles/tokens.css', (t) => t.replace(/#FFD60A/i, '#BB0099'))
  for (const key of ['article', 'service', 'project'])
    edit('src/layouts/collections.mjs', (t) =>
      t.replace(
        new RegExp('(function ' + key + '\\(p\\)\\s*\\{[\\s\\S]*?<article )'),
        '$1data-check="' + key + '" ',
      ),
    )
  fs.mkdirSync(join(dir, 'reports'), { recursive: true })
  fs.cpSync('.cache', join(dir, '.cache'), { recursive: true })
  execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: dir, stdio: 'inherit' })
  assert(fs.readFileSync(join(dir, 'dist/assets/site.css'), 'utf8').includes('#BB0099'))
  for (const p of cases) {
    const $ = load(fs.readFileSync(join(dir, 'dist', p.url, p.url.endsWith('/') ? 'index.html' : '')))
    assert.equal($('#primary a[href="/past-performance/"]').text(), 'Test portfolio')
    assert.equal($('footer a[href="/past-performance/"]').text(), 'Test portfolio')
    assert.equal($('header[data-check=header],footer[data-check=footer]').length, 2)
    assert.equal($('footer address a').first().text(), '555-555-1234')
    assert.equal(
      JSON.parse($('script[type="application/ld+json"]').text())['@graph'][0].email,
      'verify@example.test',
    )
    const key = { services: 'service', projects: 'project', blog: 'article' }[p.type]
    if (key) assert.equal($('article').attr('data-check'), key)
    result[p.type] = (result[p.type] || 0) + 1
  }
  console.log('Temporary overrides propagated:', result)
  fs.writeFileSync('reports/inheritance.json', JSON.stringify(result, null, 2))
} finally {
  fs.rmSync(dir, { recursive: true, force: true })
}
assert(!fs.readFileSync('dist/index.html', 'utf8').includes('Test portfolio'))
