import fs from 'node:fs'
import sharp from 'sharp'
import { esc } from '../src/components/shared.mjs'
import { csv } from './csv.mjs'
import register from '../src/data/photos.json' with { type: 'json' }

const directory = process.env.KMW_PHOTO_REVIEW || 'reports/final'
fs.mkdirSync(directory, { recursive: true })
const { pages } = JSON.parse(fs.readFileSync('reports/manifest.json', 'utf8'))
const items = pages.filter(({ url }) => url !== '/').flatMap(({ url }) => {
  const { lead, detail } = register[url] || {}
  return [[url, 'lead', lead], ...(detail ? [[url, 'detail', detail]] : [])]
})

const tile = { width: 286, height: 214, pictureHeight: 147 }
const groupSize = 24
for (let start = 0; start < items.length; start += groupSize) {
  const group = items.slice(start, start + groupSize)
  const layers = await Promise.all(group.map(async ([url, slot, photo], index) => {
    const left = (index % 4) * tile.width
    const top = Math.floor(index / 4) * tile.height
    const lines = url.match(/.{1,42}/g).map((line, n) =>
      `<text x="8" y="${15 + n * 12}" class="url">${esc(line)}</text>`,
    )
    const caption = slot + ' · ' + (photo?.type || 'missing')
    const label = Buffer.from(`<svg width="${tile.width}" height="67"><style>text{fill:#fff;font:11px monospace}.url{fill:#fff}</style>${lines.join('')}<text x="8" y="61">${esc(caption)}</text></svg>`)
    const thumb = photo ? await sharp('src/assets/' + photo.id + '.webp').resize({
      width: tile.width - 12,
      height: tile.pictureHeight - 4,
      fit: 'contain',
      background: '#172438',
    }).png().toBuffer() : null
    return [
      ...(thumb ? [{ input: thumb, left: left + 6, top }] : []),
      { input: label, left, top: top + tile.pictureHeight },
    ]
  }))
  await sharp({
    create: {
      width: tile.width * 4,
      height: Math.ceil(group.length / 4) * tile.height,
      channels: 3,
      background: '#172438',
    },
  }).composite(layers.flat()).jpeg({ quality: 86 }).toFile(
    directory + '/photo-contact-' + String(start / groupSize + 1).padStart(2, '0') + '.jpg',
  )
}

const dimension = 24
const basis = Array.from({ length: 8 }, (_, n) =>
  Array.from({ length: dimension }, (_, x) => Math.cos(Math.PI * (x + 0.5) * n / dimension)),
)
function perceptualHash(pixels, mirrored) {
  const coefficients = []
  for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) {
    if (!u && !v) continue
    let sum = 0
    for (let y = 0; y < dimension; y++) for (let x = 0; x < dimension; x++)
      sum += pixels[y * dimension + (mirrored ? dimension - 1 - x : x)] * basis[u][x] * basis[v][y]
    coefficients.push(sum)
  }
  const median = [...coefficients].sort((a, b) => a - b)[31]
  return coefficients.map((value) => value >= median)
}
const fingerprints = await Promise.all(items.filter(([, , photo]) => photo).map(async ([url, slot, photo]) => {
  const file = 'src/assets/' + photo.id + '.webp'
  const { width, height } = await sharp(file).metadata()
  const cropWidth = Math.floor(width * 0.72)
  const cropHeight = Math.floor(height * 0.72)
  const crop = { width: cropWidth, height: cropHeight, left: Math.floor((width - cropWidth) / 2), top: Math.floor((height - cropHeight) / 2) }
  const frames = await Promise.all([sharp(file), sharp(file).extract(crop)].map((input) =>
    input.resize(dimension, dimension, { fit: 'fill' }).grayscale().removeAlpha().raw().toBuffer(),
  ))
  return { url, slot, id: photo.id, hashes: frames.flatMap((p) => [perceptualHash(p, false), perceptualHash(p, true)]) }
}))
const candidates = []
for (let i = 0; i < fingerprints.length; i++) for (const right of fingerprints.slice(i + 1)) {
  const left = fingerprints[i]
  const difference = Math.min(...left.hashes.flatMap((a) => right.hashes.map((b) => a.filter((bit, j) => bit !== b[j]).length)))
  if (difference <= 11) candidates.push([left.url, left.slot, left.id, right.url, right.slot, right.id, difference])
}
candidates.sort((a, b) => a[6] - b[6])
fs.writeFileSync(directory + '/photo-similarity.csv', csv([
  ['URL', 'Slot', 'Photo', 'Other URL', 'Other slot', 'Other photo', 'Hamming distance'],
  ...candidates,
]))
console.log(items.length + ' photo slots in contact sheets and ' + candidates.length + ' perceptual candidates for visual review.')
