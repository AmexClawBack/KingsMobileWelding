import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { load } from 'cheerio'
import sharp from 'sharp'
import { co } from '../src/content.mjs'
import register from '../src/data/photos.json' with { type: 'json' }
import clients from '../src/data/clients.json' with { type: 'json' }
import associations from '../src/data/associations.json' with { type: 'json' }
import { csv } from './csv.mjs'

const marks = new Set([
  co.logo,
  '/assets/img/coverage.svg',
  '/assets/img/favicon-32.png',
  '/assets/img/favicon-180.png',
  ...[...Object.keys(clients), ...Object.keys(associations)].map((id) => '/assets/img/' + id + '.webp'),
])

export async function checkPhotos({ allowMissing = false, writeRegister = false } = {}) {
  const { pages } = JSON.parse(fs.readFileSync('reports/manifest.json', 'utf8'))
  const seen = new Map()
  const missing = []
  const derivatives = new Map()
  const rows = [['Canonical URL', 'Slot', 'Source ID', 'Working asset', 'Original', 'Provenance', 'Approved use', 'Depicted subject and alt text', 'Credit', 'Focal point', 'Action', 'Status']]
  const sharedCSS = fs.readFileSync('dist/assets/site.css', 'utf8')
  const photoPath = (input) => {
    const url = new URL(input, co.url)
    return url.origin === co.url && marks.has(url.pathname) ? null : url.pathname
  }
  const background = (style) =>
    Array.from(style.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g), ([, src]) => src.trim())
      .filter((src) => /\.(?:avif|gif|jpe?g|png|webp)(?:[?#]|$)/i.test(src))
      .map(photoPath)
      .filter(Boolean)

  assert.deepEqual(background(sharedCSS), [], 'Shared CSS contains an unregistered photograph')
  for (const { url, title } of pages.filter(({ url }) => url !== '/')) {
    const file = 'dist' + url + (url.endsWith('/') ? 'index.html' : '')
    const $ = load(fs.readFileSync(file, 'utf8'))
    const canonical = co.url + url
    assert.equal($('link[rel=canonical]').attr('href'), canonical, 'Incorrect canonical for ' + url)
    const assigned = register[url] || {}
    if (!assigned.lead) {
      missing.push(url)
      rows.push([canonical, 'lead', '', '', '', '', '', title, '', '', 'Source an exclusive relevant photo', 'Missing'])
    }
    const photos = $('img').toArray().filter((img) => photoPath($(img).attr('src')))
    const posters = $('video[poster], input[type=image][src], svg image').toArray().map((node) =>
      $(node).attr('poster') || $(node).attr('src') || $(node).attr('href') || $(node).attr('xlink:href'),
    ).filter(Boolean).map(photoPath).filter(Boolean)
    assert.deepEqual(posters, [], 'Unregistered image placement on ' + url)
    assert.deepEqual(background($('style').text() + $('[style]').toArray().map((n) => n.attribs.style).join('\n')), [], 'Unregistered CSS photograph on ' + url)
    assert.equal(photos.length, Object.keys(assigned).length, 'Unexpected photo count on ' + url)
    const slots = new Set()
    let lead = null
    for (const node of photos) {
      const img = $(node)
      const figure = img.closest('[data-photo-slot]')
      const slot = figure.attr('data-photo-slot')
      const record = assigned[slot]
      assert(record && !slots.has(slot), 'Unexpected or duplicate photo slot on ' + url)
      slots.add(slot)
      assert(!seen.has(record.source), 'Duplicate photo source on ' + url + ' and ' + seen.get(record.source))
      seen.set(record.source, url)
      assert.equal(figure.attr('data-photo-source'), record.source, 'Incorrect source identity on ' + url)
      assert.equal(img.attr('alt'), record.alt, 'Incorrect photo alt text on ' + url)
      if (record.type === 'illustrative') assert.equal(figure.find('figcaption').text(), record.credit)
      const src = img.attr('src')
      if (slot === 'lead') lead = co.url + src
      const owner = record.type === 'owner'
      const upload = record.original.startsWith('KMW owner upload:')
      const provenance = owner ? (upload ? 'KMW site photo upload' : 'Previously published KMW site material') : 'OpenAI ImageGen'
      rows.push([
        canonical, slot, record.source, 'src/assets/' + record.id + '.webp', record.original,
        provenance, owner ? 'KMW photo for assigned scope' : 'Labeled editorial illustration',
        record.alt, record.credit, record.focal || '50% 50%',
        owner ? 'Preserve or reassign original' : 'Use generated illustration', 'Installed',
      ])
      const references = [src]
      for (const element of img.closest('picture').find('[srcset]').toArray()) {
        for (const entry of $(element).attr('srcset').split(',')) {
          const [reference, descriptor] = entry.trim().split(/\s+/)
          assert.equal(descriptor, reference.match(/-(\d+)\.(?:avif|webp)$/)?.[1] + 'w', 'Incorrect srcset descriptor on ' + url)
          references.push(reference)
        }
      }
      for (const reference of references) {
        const match = reference.match(/^\/media\/([\w-]+)-(\d+)\.(avif|webp)$/)
        assert(match && match[1] === record.id, 'Unregistered derivative ' + reference + ' on ' + url)
        if (!derivatives.has(reference))
          derivatives.set(reference, sharp('dist' + reference).metadata().then(({ width, height }) => {
            assert.equal(width, Number(match[2]), 'Wrong width in ' + reference)
            return { width, height }
          }))
      }
      const dimensions = await derivatives.get(src)
      assert.equal(Number(img.attr('width')), dimensions.width, 'Incorrect photo width on ' + url)
      assert.equal(Number(img.attr('height')), dimensions.height, 'Incorrect photo height on ' + url)
    }
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]'])
      assert.equal($(selector).attr('content') || null, lead, 'Incorrect sharing photo on ' + url)
    const schema = JSON.parse($('script[type="application/ld+json"]').text())['@graph']
    for (const item of schema.filter((item) => ['Article', 'WebPage'].includes(item['@type'])))
      assert.equal(item.image || null, lead, 'Incorrect structured-data photo on ' + url)
  }
  await Promise.all(derivatives.values())
  if (writeRegister) fs.writeFileSync('reports/POST_LAUNCH_PHOTOS.csv', csv(rows))
  assert(allowMissing || !missing.length, 'Missing required photos on ' + missing.length + ' interior pages. See reports/POST_LAUNCH_PHOTOS.csv.')
  return { installed: seen.size, missing, derivatives: derivatives.size }
}

if (process.argv[1] && path.basename(process.argv[1]) === 'check-photos.mjs') {
  const result = await checkPhotos({ allowMissing: process.argv.includes('--allow-missing'), writeRegister: true })
  console.log(`${result.installed} exclusive photo placements. ${result.derivatives} verified derivatives. ${result.missing.length} pages missing photos.`)
}
