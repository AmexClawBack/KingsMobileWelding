import assert from 'node:assert/strict'
import register from './data/photos.json' with { type: 'json' }

const photoSlots = ['lead', 'detail']
const percentagePair = /^(\d{1,3})% (\d{1,3})%$/
function focalCoordinates(focal) {
  const match = percentagePair.exec(focal)
  assert(match && match.slice(1).every((n) => Number(n) <= 100), 'Invalid photo focal point ' + focal)
  return match.slice(1)
}

export function photoFocalClass(focal) {
  if (!focal || focal === '50% 50%') return ''
  return 'focal-' + focalCoordinates(focal).join('-')
}

export function photoStyles() {
  const focalPoints = new Set(Object.values(register).flatMap((slots) =>
    Object.values(slots).map((photo) => photo.focal).filter(photoFocalClass),
  ))
  return [...focalPoints].map((focal) => {
    const [x, y] = focalCoordinates(focal)
    return `.page-photo.${photoFocalClass(focal)} img { object-position: ${x}% ${y}%; }`
  }).join('\n')
}

export function assignPhotos(pages, assets) {
  const interior = new Set(pages.filter((p) => p.url !== '/').map((p) => p.url))
  const used = new Map()
  for (const [url, slots] of Object.entries(register)) {
    assert(interior.has(url), 'Unknown interior photo page ' + url)
    for (const [slot, photo] of Object.entries(slots)) {
      assert(photoSlots.includes(slot), 'Unknown photo slot ' + url + ' ' + slot)
      assert(slot !== 'detail' || url.startsWith('/past-performance/'), 'Unused detail slot ' + url)
      const asset = assets.get(photo.id)
      assert(asset, 'Unknown photo ' + photo.id + ' on ' + url)
      assert(/^[\w-]+$/.test(photo.source), 'Missing normalized source ID on ' + url)
      assert(['owner', 'illustrative'].includes(photo.type), 'Invalid photo source type on ' + url)
      assert(photo.original?.trim() && photo.alt?.trim() && photo.credit?.trim(), 'Incomplete photo on ' + url)
      if (photo.focal) focalCoordinates(photo.focal)
      for (const identity of [photo.source, asset.hash]) {
        assert(!used.has(identity), 'Photo ' + photo.id + ' on ' + url + ' also used on ' + used.get(identity))
        used.set(identity, url + ' ' + slot)
      }
    }
  }
  return pages.map((page) => ({
    ...page,
    photos: Object.fromEntries(
      Object.entries(register[page.url] || {}).map(([slot, photo]) => [
        slot,
        { ...photo, ...assets.get(photo.id) },
      ]),
    ),
  }))
}

export function primaryImage(photo) {
  const width = photo.sizes.find((size) => size >= 880) || photo.sizes.at(-1)
  return {
    path: '/media/' + photo.id + '-' + width + '.webp',
    width,
    height: Math.round((photo.height * width) / photo.width),
  }
}
