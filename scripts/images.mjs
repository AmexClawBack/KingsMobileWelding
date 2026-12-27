import sharp from 'sharp'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
export async function images() {
  fs.mkdirSync('dist/media', { recursive: true })
  fs.mkdirSync('.cache', { recursive: true })
  const jobs = []
  for (const file of fs.readdirSync('src/assets')) {
    const input = fs.readFileSync('src/assets/' + file)
    const key = createHash('sha256').update(input).digest('hex').slice(0, 16)
    for (const n of [480, 880, 1400])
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
}
