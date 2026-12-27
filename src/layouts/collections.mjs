import { co, hq } from '../content.mjs'
import { label, esc, photo, more, contacts, quote } from '../components/shared.mjs'
import { resources } from '../components/related.mjs'
import estimating from '../data/estimating.json' with { type: 'json' }
import { heading, section, container } from '../components/shared.mjs'
const qualification = (p) =>
  p.topic === 'Bridge'
    ? 'We can provide AWS D1.5 records and NCDOT bridge welder documentation for review. Our VDOT status is Prequalified Subcontractor Only.'
    : p.topic === 'Foundations'
      ? 'We review the specified welding code for each pile, casing and connection. Send the required welder records and inspection checklist with the foundation drawings.'
      : p.topic === 'Water'
        ? 'Hydraulic steel packages have project-specific requirements. Include procedure, welder and inspection requirements with the bid documents for a scope review.'
        : 'We can supply AWS D1.1 structural welding records for applicable steel work. Send the owner’s specifications so we can match welder and procedure records to the assignment.'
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
  return `<article class="copy article">${p.date ? ' <time datetime="' + esc(p.date) + '">' + new Date(p.date + 'T12:00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' }) + '</time>' : ''}${blocks(p.blocks)}${p.topic === 'Bridge' ? section('North Carolina bridge work', 'NCDOT bridge-certified welders are available. Include the applicable North Carolina provisions and required records with your request.') : ''}${more('Review Qualifications', '/qualifications/')}</article>`
}
export function project(p) {
  return `<article class="copy"><div class="facts"><b>${esc(p.status)}</b><span>${esc(p.setting)}</span></div>${section('Site Conditions', p.challenge)}${section('Work Performed', p.work)}${p.detail ? photo(p.detail, 'Field detail from ' + p.title) : ''}${section('Planning Similar Work', qualification(p))}${more('Discuss a Similar Project', '/contact/')}</article>`
}
function estimate(p) {
  const [title, first, second] = estimating[p.topic]
  return `<section>${heading(title)}<p>${esc(first)}</p><p>${esc(second)}</p></section>`
}
export function service(p) {
  return `<article class="copy">${section('What to Include in Your RFQ', p.planning)}${estimate(p)}
 ${section('Qualifications & Inspection', qualification(p))}${more('Qualifications & Documentation', '/qualifications/')}
 ${section('Crew Mobilization', co.availability + ' Include your site location, work windows and any access or onboarding deadlines so we can plan the crew and equipment.')}${quote()}</article>`
}
function industry(p) {
  return `<article class="copy">${section('Questions for Preconstruction', p.planning)}${estimate(p)}
 ${section('Scope Review', qualification(p))}${more('Contractor Prequalification', '/procurement/')}
 ${section('Scheduling a Crew', co.availability + ' Share the sequence of work and any dates when steel, access equipment or inspection staff will be available.')}${quote()}</article>`
}
function location(p) {
  return `<article class="copy">${section('Planning Site Access', p.planning)}${section('Before Mobilization', qualification(p))}${more('View all Service Areas', '/areas/')}${section('Bids & Scheduling', 'Send the site location, drawings or photos and the date you need a response. Our crews travel from ' + hq + ' for work of any size or duration.')}${contacts()}</article>`
}
export const detail = (p) =>
  container(
    `<div class="columns">${{ blog: article, locations: location, industries: industry, projects: project, services: service }[p.type](p)}${resources(p)}</div>`,
  )
