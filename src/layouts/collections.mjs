import { co, hq } from '../content.mjs'
import { esc, pagePhoto, more, contacts, quote } from '../components/shared.mjs'
import { resources } from '../components/related.mjs'
import estimating from '../data/estimating.json' with { type: 'json' }
import { heading, section, container } from '../components/shared.mjs'
export const articleDate = (date) =>
  date ? '<time datetime="' + esc(date) + '">' + new Date(date + 'T12:00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }) + '</time>' : ''
function blocks(items) {
  let result = '',
    open = false
  for (const [tag, t] of items) {
    if (open && tag !== 'li') result += '</ul>'
    if (tag === 'li' && !open) result += '<ul>'
    open = tag === 'li'
    result += tag === 'h' ? heading(t) : `<${tag}>${esc(t)}</${tag}>`
  }
  return result + (open ? '</ul>' : '')
}
export function article(p) {
  return `<article class="copy article">${articleDate(p.date)}${blocks(p.blocks)}${more('Review Qualifications', '/qualifications/')}</article>`
}
export function project(p) {
  return `<article class="copy"><div class="facts"><b>${esc(p.status)}</b><span>${esc(p.setting)}</span></div>${section('Site Conditions', p.challenge)}${section('Work Performed', p.work)}${pagePhoto(p.photos.detail, 'detail', '(max-width: 900px) 94vw, 52vw')}${more('Discuss a Similar Project', '/contact/')}</article>`
}
function estimate(p) {
  const [title, first, second] = estimating[p.topic]
  return `<section>${heading(title)}<p>${esc(first)}</p><p>${esc(second)}</p></section>`
}
export function service(p) {
  return `<article class="copy">${section('What to Include in Your RFQ', p.planning)}
 ${p.scopeReview ? section('Scope & Inspection', p.scopeReview) : ''}
 ${more('Qualifications & Documentation', '/qualifications/')}<p class="crew-availability">${esc(co.availability)}</p>${quote()}</article>`
}
function industry(p) {
  return `<article class="copy">${section('Questions for Preconstruction', p.planning)}${estimate(p)}
 ${more('Contractor Prequalification', '/procurement/')}<p class="crew-availability">${esc(co.availability)}</p>${quote()}</article>`
}
function location(p) {
  return `<article class="copy">${section('Planning Site Access', p.planning)}${more('View all Service Areas', '/areas/')}${section('Bids & Scheduling', 'Send the site location, drawings or photos and the date you need a response. Our crews travel from ' + hq + ' for work of any size or duration.')}${contacts()}</article>`
}
export const detail = (p) =>
  container(
    `<div class="columns">${{ blog: article, locations: location, industries: industry, projects: project, services: service }[p.type](p)}${resources(p)}</div>`,
  )
