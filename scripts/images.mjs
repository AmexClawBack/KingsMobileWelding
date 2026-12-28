import sharp from 'sharp'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
const widths = [480, 880, 1400]

export async function images() {
  fs.mkdirSync('dist/media', { recursive: true })
  fs.mkdirSync('.cache', { recursive: true })
  const jobs = []
  const photos = new Map()
  for (const file of fs.readdirSync('src/assets')) {
    if (!file.endsWith('.webp')) continue
    const id = file.slice(0, -5)
    const input = fs.readFileSync('src/assets/' + file)
    const hash = createHash('sha256').update(input).digest('hex')
    const key = hash.slice(0, 16)
    const { width, height } = await sharp(input).metadata()
    const sizes = [...new Set(widths.map((n) => Math.min(n, width)))]
    photos.set(id, { width, height, sizes, hash })
    // Keep established derivative URLs available when the original is smaller.
    for (const n of new Set([...widths, ...sizes]))
      for (const ext of ['webp', 'avif']) {
        const asset = file.split('.')[0] + '-' + n + '.' + ext
        jobs.push(async () => {
          const cache = '.cache/' + key + '-' + asset
          if (!fs.existsSync(cache))
            await sharp(input)
              .resize(n, null, { withoutEnlargement: true })
              .toFormat(ext, { quality: ext === 'avif' ? 49 : 79, effort: 3 })
              .toFile(cache)
          fs.copyFileSync(cache, 'dist/media/' + asset)
        })
      }
  }
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (jobs.length) await jobs.pop()()
    }),
  )
  return photos
}
