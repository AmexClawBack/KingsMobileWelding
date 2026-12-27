// Read approved content from the feed used by the existing sync workflow.
// Existing local revisions are never replaced without an explicit slug.
import { load } from 'cheerio'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { blog, read } from '../src/content.mjs'
const [source = 'assets/feed.xml', slug, topic, image, category] = process.argv.slice(2)
const xml = load(fs.readFileSync(source, 'utf8'), { xml: true })
const entries = xml('entry').toArray()
assert(entries.length, 'Expected an Atom feed with full post content')
let found = false
for (const entry of entries) {
  const post = xml(entry)
  const path = new URL(post.find('link[rel=alternate]').attr('href') || post.find('id').text()).pathname
  const id = path.match(/\/posts\/([\w-]+)\/?$/)?.[1]
  if (!id) continue
  const existing = blog.find((p) => p.slug === id)
  if (!slug) {
    console.log(existing ? 'Existing' : 'New', id)
    continue
  }
  if (slug !== id) continue
  found = true
  const $ = load(post.find('content').text())
  $('script,style,iframe,form,object,nav').remove()
  const text = (e) => $(e).text().replace(/\s+/g, ' ').trim()
  const blocks = $('p,li,h2,h3')
    .toArray()
    .filter((e) => !$(e).parents('li').length && text(e))
    .map((e) => [e.name.startsWith('h') ? 'h' : e.name, text(e)])
  const intro = blocks.find((b) => b[0] === 'p')
  const data = {
    title: post.find('title').text().split(' | ')[0].trim(),
    topic: topic || existing?.topic,
    image: image || existing?.image,
    category: category || existing?.category,
    date: post.find('published').text().slice(0, 10),
    intro: intro?.[1],
    blocks: blocks.filter((b) => b !== intro),
  }
  assert(
    data.title &&
      data.intro &&
      data.blocks.length &&
      data.category &&
      /^[\w-]+$/.test(data.image) &&
      fs.existsSync('src/assets/' + data.image + '.webp') &&
      data.topic,
    'Include topic, existing photo ID and category',
  )
  fs.writeFileSync('src/content/blog/' + slug + '.json', JSON.stringify(data, null, 2) + '\n')
  console.log('Imported ' + slug + '. Review the diff before building.')
}
if (slug && !found) throw Error('Slug not found in feed')
