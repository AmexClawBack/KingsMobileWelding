import { nav, co, hq, tel, mail } from '../content.mjs'
import certifications from '../data/certifications.json' with { type: 'json' }
import clients from '../data/clients.json' with { type: 'json' }
import associations from '../data/associations.json' with { type: 'json' }
import { photoFocalClass, primaryImage } from '../photos.mjs'
export const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const heading = (t) => `<h2>${esc(t)}</h2>`
export const section = (title, text) => `<section>${heading(title)}<p>${esc(text)}</p></section>`
export const container = (content) => `<div class="wrap space">${content}</div>`
const glyph = {
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  up: 'M5 19 19 5M6 5h13v13',
  down: 'm5 9 7 7 7-7',
  phone: 'M7 3H4c-2 0-1 6 2 11s11 9 14 7l1-4-5-3-2 2c-3-1-5-3-6-6l2-2z',
  beam: 'M4 4h16v3h-6v10h6v3H4v-3h6V7H4z',
  bridge: 'M1 16h22M5 20V5m14 15V5M1 13 5 6q7 12 14 0l4 7M9 11v5m6-5v5m-3-4v4',
  helmet: 'M3 16a9 9 0 0 1 6-10m6 0a9 9 0 0 1 6 10M9 11V5h6v6M2 16h20v3q-10 3-20 0z',
  road: 'M9 4 2 20h20L15 4zM12 6v2m0 4v2m0 4v2',
  state: 'M1 18l5-4 2 1 4-5 2-5 5 3-1 3 2 1-1 2 3 1 1 3z',
}
export const icon = (name = 'arrow') =>
  `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[name]}"/></svg>`
export const link = (text, url, cls = '') => `<a class="${cls}" href="${esc(url)}">${esc(text)}</a>`
export const more = (text, url) => `<a class="more" href="${url}">${esc(text)} ${icon()}</a>`
export const button = (text, url) => `<a class="btn" href="${url}">${esc(text)} ${icon('up')}</a>`
export const quote = () => button(...nav.quote)
export const label = (text) => `<div class="label">${esc(text)}</div>`
export const contacts = () => `<address>${link(co.phone, tel)}${link(co.email, mail)}</address>`
export const social = () =>
  Object.entries(co.social)
    .map(([text, url]) => link(text, url))
    .join('')
export const logo = () =>
  `<a class="brand" href="/" aria-label="${esc(co.brand)} home"><img src="${co.logo}" width="580" height="261" alt="${esc(co.brand)}"></a>`
export const photo = (id, alt = '', eager = false, sizes = '(max-width: 680px) 100vw, 45vw', record) => {
  const base = '/media/' + id
  const widths = record?.sizes || [480, 880, 1400]
  const preferred = record ? primaryImage(record) : { path: base + '-880.webp', width: 880, height: 720 }
  const set = (ext) => widths.map((n) => base + '-' + n + '.' + ext + ' ' + n + 'w').join(', ')
  return `<picture><source type="image/avif" sizes="${sizes}" srcset="${set('avif')}"><img src="${preferred.path}" srcset="${set('webp')}" sizes="${sizes}" width="${preferred.width}" height="${preferred.height}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`
}
export function pagePhoto(record, slot, sizes) {
  if (!record) return ''
  const illustration = record.type === 'illustrative'
  const caption = illustration ? '<figcaption>' + esc(record.credit) + '</figcaption>' : ''
  const className = ['page-photo', photoFocalClass(record.focal)].filter(Boolean).join(' ')
  return `<figure class="${className}" data-photo-slot="${slot}" data-photo-source="${esc(record.source)}">${photo(record.id, record.alt, slot === 'lead', sizes, record)}${caption}</figure>`
}
export const strip = () =>
  `<div class="strip"><div class="wrap">${certifications.map(([symbol, a, b]) => `<a href="/qualifications/">${icon(symbol)}<span>${esc(a)} <span>${esc(b)}</span></span></a>`).join('')}</div></div>`
export const logos = (trade = false) =>
  `<section class="wrap space" id="${trade ? 'associations' : 'clients'}">${label(trade ? 'Memberships' : 'Organizations we’ve worked with')}<h2>${trade ? 'Industry Associations' : 'Selected Clients'}</h2><div class="logos ${trade ? 'trade' : ''}">${Object.entries(
    trade ? associations : clients,
  )
    .map(
      ([id, name]) =>
        `<div><img loading="lazy" src="/assets/img/${id}.webp" alt="${esc(name)}" width="170" height="78">${trade ? esc(name) : ''}</div>`,
    )
    .join('')}</div></section>`
export const callout = () =>
  `<section class="callout"><div class="wrap split"> <div>${label('Estimating')}<h2>Invite Kings to Bid</h2><p>Send drawings, specifications, site photos and welding requirements with your project schedule and bid deadline.</p></div>${quote()}</div></section>`
export const map = () =>
  `<section class="wrap map"><div>${label('Serving all 50 states')}<h2>Based in ${co.state}.<br>Available Nationwide.</h2><p>Our crews travel from ${hq} for every project type, size and duration. We coordinate equipment, site access and shift coverage with your team.</p>${more('Explore Service Areas', '/areas/')}</div><img src="/assets/img/coverage.svg" width="740" height="467" loading="lazy" alt="Welding service coverage across all 50 United States, including Alaska and Hawaii"></section>`
export function card(p, text = p.title) {
  return `<a class="card" href="${p.url}">${photo(p.image, '', false, '(max-width:680px) 92vw, 33vw')}<span>${esc(text)}${icon('up')}</span></a>`
}
export const cards = (items, names = []) =>
  `<div class="cards">${items.map((v, i) => card(v, names[i])).join('')}</div>`
export const list = (items) => `<div class="links">${items.map((p) => more(p.title, p.url)).join('')}</div>`
