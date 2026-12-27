import { detail } from './collections.mjs'
import { guides } from '../data/guides.mjs'
export { guides }
import {
  co,
  core,
  projects,
  services,
  blog,
  locations,
  groups,
  documentURL,
  hq,
  featured,
} from '../content.mjs'
import {
  label,
  link,
  photo,
  more,
  button,
  esc,
  list,
  cards,
  logos,
  contacts,
  strip,
  quote,
} from '../components/shared.mjs'
import { form } from '../components/form.mjs'
import { heading, section, container } from '../components/shared.mjs'
const directory = (items) =>
  items.map(([name, arr]) => `<section class="directory">${heading(name)}${list(arr)}</section>`).join('')
const unique = (arr) => [...new Set(arr)]
function capabilities() {
  return container(
    cards(core.slice(0, 3)) +
      directory(
        [
          ['Core Services', core.slice(3)],
          ...unique(services.map((p) => p.topic))
            .sort()
            .map((t) => [t, services.filter((p) => !core.includes(p) && p.topic === t)]),
        ].filter(([, items]) => items.length),
      ),
  )
}
function markets() {
  return container(
    groups
      .map(
        ([name, items]) =>
          `<section class="directory">${heading(name)}${cards(items.slice(0, 3))}${list(items.slice(3))}</section>`,
      )
      .join(''),
  )
}
function portfolio() {
  return container(
    `<div id="featured">${cards([featured, ...projects.filter((p) => p !== featured)])}</div><section class="directory">${heading('Additional Field Work')}<p>Completed scopes also include Fort Eustis miscellaneous metals and stud welding, fixed roof ladders, billboard and university sign steel, transfer station chute repairs, galvanized solar pile splices and storefront reinforcement.</p></section>`,
  )
}
function insights() {
  return container(
    `<label class="filter" hidden>Filter by topic<select id="category"><option value="">All topics</option>${unique(
      blog.map((p) => p.category),
    )
      .sort()
      .map((c) => `<option>${esc(c)}</option>`)
      .join(
        '',
      )}</select></label><div class="posts">${blog.map((p) => `<a class="post" href="${p.url}" data-category="${esc(p.category)}">${photo(p.image, '', false, '(max-width:680px) 92vw, 30vw')}<div><small>${esc(p.category)}</small>${heading(p.title)}</div></a>`).join('')}</div>`,
  )
}
function areas() {
  const bridges = locations.filter((p) => p.slug.endsWith('-welding'))
  return container(
    `<div class="columns"><div class="copy">${section('Traveling Welding Crews', 'We coordinate travel, rig access and staffing for a single repair, a short outage or a multi-phase build. Send site addresses, gate requirements, crew hours and the current schedule.')}${section('Hampton Roads & the Mid-Atlantic', 'Our home region includes the Peninsula, South Hampton Roads and nearby North Carolina. We also serve Virginia’s Eastern Shore, the Northern Neck, central Virginia, Maryland, Washington, DC and the Carolinas.')}${more('Request Prequalification Records', '/procurement/')}</div><img class="coverage" src="/assets/img/coverage.svg" alt="Nationwide service area including Alaska and Hawaii" width="740" height="467"></div>${directory(
      [
        ['Local & Regional Service', locations.filter((p) => !bridges.includes(p))],
        ['Regional Bridge Work', bridges],
      ],
    )}`,
  )
}
const standard = (items, cta = more('Request a Quote', '/contact/')) =>
  container(
    `<div class="columns"><article class="copy">${items.map((pair) => section(...pair)).join('')}${cta}</article><aside class="resources">${label('Contact Kings')}${contacts()}<p>${esc(co.availability)}</p>${more('Contractor Resources', '/procurement/')}</aside></div>`,
  )
function qualifications() {
  return (
    strip() +
    standard(
      [
        [
          'AWS D1.1 Structural Steel',
          'We provide structural welding qualifications for field connections, reinforcing steel members and repairs. Send the required process, position and project specifications so we can match records to the assigned work.',
        ],
        [
          'AWS D1.5 & NCDOT',
          'Bridge packages can require both code-specific welding records and agency documentation. We have NCDOT bridge-certified welders available. Submit the owner’s requirements with your request.',
        ],
        [
          'Virginia & Federal Procurement',
          'VDOT Prequalified Subcontractor Only. Virginia SWaM Certified. SAM.gov registration and Virginia eVA information are available for contractor review.',
        ],
        [
          'Project-Specific Review',
          'We review hydraulic steel and other specialized scopes against the contract. Structural qualifications alone do not establish pressure vessel, pipeline, nuclear, underwater or process piping qualifications.',
        ],
      ],
      list([
        { title: 'Safety & Quality', url: '/safety-compliance/' },
        { title: 'Vendor Onboarding', url: '/procurement/' },
        { title: 'Request Documentation', url: '/contact/?request=documents' },
      ]),
    )
  )
}
function procurement() {
  return container(`<div class="columns"><article class="copy" id="documents">${label('Vendor information')}${heading('Capability Statement')}<p>Download our field welding capabilities, representative projects and contact details for your bid file.</p>${button('Download PDF', documentURL)}
 ${section('Request Documentation', 'Send the name of your project and the prequalification checklist. We can provide welding qualifications, insurance certificates, safety records and a W-9 through an appropriate exchange with your team.')}
 ${section('Public Contracting', 'Request Virginia SWaM certification, VDOT Prequalified Subcontractor Only documentation, SAM.gov registration information or Virginia eVA vendor details. Include the due date and instructions for your vendor portal.')}${button('Request Documents', '/contact/?request=documents')}</article><aside class="resources">${label('For contractors')}${list([{ title: 'Welding Qualifications', url: '/qualifications/' }, { title: 'Safety & Quality', url: '/safety-compliance/' }, ...guides])}</aside></div>`)
}
const company = () =>
  standard(
    [
      [
        'Built in the Field',
        'Our background is hands-on welding, fabrication and construction. We work with estimators to define the steel package, then coordinate field access, fit-up and inspection with superintendents and other trades.',
      ],
      [
        'From Virginia to Your Jobsite',
        co.availability +
          ' We support general contractors, heavy civil teams, fabricators, utilities, facility operators and public-sector primes.',
      ],
    ],
    more('Explore Our Capabilities', '/services/'),
  ) +
  logos(true) +
  logos()
export const inside = (p) => {
  if (p.type === 'guides')
    return standard(
      [
        ['Preparing Your Information', p.body],
        [
          'Before Submitting',
          'Use the official portal for current instructions and private records. Confirm the requested evidence with the buyer before including it in a bid.',
        ],
      ],
      more(p.action, p.source),
    )
  if (p.type !== 'page') return detail(p)
  const layouts = {
    '/services/': capabilities,
    '/industries/': markets,
    '/past-performance/': portfolio,
    '/areas/': areas,
    '/blog/': insights,
    '/qualifications/': qualifications,
    '/procurement/': procurement,
    '/about.html': company,
    '/contact/': () => form(),
    '/careers/': () => form(true),
    '/safety-compliance/': () =>
      standard(
        [
          [
            'Site Coordination',
            'We review orientation, access, work permits and site-specific hazards with the controlling contractor. Bring the project team into the discussion early for restricted areas, rail windows, waterfront work and occupied buildings.',
          ],
          [
            'Quality Planning',
            'Identify the applicable procedure, material, inspection stages, testing responsibilities and turnover records before welding. Report drawing conflicts to the designated project contact for direction.',
          ],
          [
            'Documentation',
            'Request welder records, insurance and safety information for your subcontractor review. Include any project forms or owner requirements.',
          ],
        ],
        more('Request Documentation', '/contact/?request=documents'),
      ),
    '/terms.html': () =>
      standard([
        [
          'Project Information',
          'Examples describe individual assignments. They are general information and cannot replace approved drawings, engineering review or project specifications.',
        ],
        [
          'Estimates',
          'Submitting a request does not reserve a crew or establish a contract. Confirm scope, price, dates and availability directly with Kings.',
        ],
      ]),
    '/privacy.html': () =>
      standard([
        [
          'Inquiries',
          'Contact and career forms send the information and files you select to Kings through Formspree so we can review and respond. Contact us about correcting or removing information. Do not include confidential drawings, tax forms or medical information.',
        ],
        [
          'Site Measurement',
          'Our live site uses Google Analytics to measure page use, phone and email link clicks, statement downloads and confirmed requests. Analytics may use cookies. Form field contents and attachments are excluded from our custom events.',
        ],
      ]),
    '/quote-request-received/': () => standard([], more('View Projects', '/past-performance/')),
    '/404.html': () =>
      container(
        list([
          { title: 'Homepage', url: '/' },
          { title: 'All Capabilities', url: '/services/' },
          { title: 'Contact Kings', url: '/contact/' },
        ]),
      ),
  }
  return layouts[p.url]()
}
