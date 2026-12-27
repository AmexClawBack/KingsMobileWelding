import fs from 'node:fs'
import assert from 'node:assert/strict'
import company from './data/company.json' with { type: 'json' }
import nav from './data/navigation.json' with { type: 'json' }
export { company as co, nav }
export const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const topics = [
  'Bridge',
  'Steel',
  'Commercial',
  'Water',
  'Marine',
  'Foundations',
  'Industrial',
  'Power',
  'Rail',
]
export function collection(type, base) {
  const dir = 'src/content/' + type
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const slug = f.slice(0, -5),
        v = read(dir + '/' + f)
      assert(/^[\w-]+$/.test(slug), f)
      const fields = [
        'title',
        'intro',
        'topic',
        'image',
        ...(type === 'projects'
          ? ['setting', 'status', 'challenge', 'work', 'services', 'industries']
          : type === 'blog'
            ? ['category', 'blocks']
            : ['planning']),
      ]
      for (const field of fields)
        assert(
          Array.isArray(v[field]) ? v[field].length : typeof v[field] === 'string' && v[field].trim(),
          f + ' missing ' + field,
        )
      if (type === 'blog' && v.date)
        assert(
          /^\d{4}-\d{2}-\d{2}$/.test(v.date) && Number.isFinite(Date.parse(v.date)),
          f + ' invalid date',
        )
      assert(topics.includes(v.topic), f)
      for (const key of [v.image, v.detail].filter(Boolean))
        assert(/^[\w-]+$/.test(key) && fs.existsSync('src/assets/' + key + '.webp'), 'Invalid photo ' + key)
      if (type === 'blog')
        for (const [tag, s] of v.blocks) assert(['p', 'li', 'h'].includes(tag) && s?.trim(), f)
      return { ...v, type, slug, url: base + slug + (type === 'locations' ? '.html' : '/') }
    })
}
export const services = collection('services', '/services/'),
  industries = collection('industries', '/industries/'),
  projects = collection('projects', '/past-performance/'),
  locations = collection('locations', '/areas/'),
  blog = collection('blog', '/blog/posts/').sort((a, b) => (b.date || '').localeCompare(a.date || ''))
export const by = (list, slug) => {
  let match = list.find((v) => v.slug === slug)
  assert(match, 'Unknown reference ' + slug)
  return match
}
export const core = nav.core.map((s) => by(services, s))
export const featured = by(projects, 'railroad-trestle')
for (const p of projects) {
  p.services.forEach((s) => by(services, s))
  p.industries.forEach((s) => by(industries, s))
}
export const groups = Object.entries(nav.groups).map(([label, ids]) => [
  label,
  ids.map((id) => by(industries, id)),
])
for (const item of industries)
  if (!groups.some(([, arr]) => arr.includes(item))) groups.at(-1)[1].push(item)
export const tel = 'tel:+1' + company.phone.replace(/\D/g, '')
export const mail = 'mailto:' + company.email
export const hq = company.city + ', ' + company.state
export const documentURL = '/assets/docs/KMW_Capabilities_Statement.pdf'
export const pages = [
  [
    '/',
    'Certified Field Welding for Heavy Construction',
    'Nationwide field welding and fabrication for structural steel, bridges and deep foundations. Based in Newport News, Virginia. Invite Kings to bid.',
    'welder',
  ],
  [
    '/services/',
    'Welding Capabilities',
    'Find field welding, structural repairs and fabrication services by scope. Our crews travel throughout the United States.',
    'field',
  ],
  [
    '/industries/',
    'Industries We Serve',
    'Explore how we support infrastructure, energy, water, marine, commercial and industrial contractors.',
    'drive',
  ],
  [
    '/past-performance/',
    'Project Portfolio',
    'Explore completed welding scopes, the conditions our crews worked in and the steel they installed or repaired.',
    'bracing',
  ],
  [
    '/about.html',
    'About Kings',
    'We are a specialty field welding and fabrication subcontractor based in ' +
      hq +
      '. Our crews travel to jobsites across the country.',
    'rig',
  ],
  [
    '/areas/',
    'Nationwide Field Welding',
    'From our headquarters in ' +
      hq +
      ', we mobilize welding crews to all 50 states for every industry, project size and duration.',
    'rig',
  ],
  [
    '/qualifications/',
    'Welding Qualifications',
    'Review our structural and bridge welding qualifications, state certifications and contractor prequalification resources.',
    'field',
  ],
  [
    '/procurement/',
    'Contractor Prequalification',
    'Get a capability statement, request vendor records or invite Kings to complete your subcontractor onboarding package.',
    'steel',
  ],
  [
    '/safety-compliance/',
    'Safety & Quality',
    'Before a crew arrives, we coordinate site access, hot work controls, welding procedures and inspection requirements with the contractor.',
    'safety',
  ],
  [
    '/blog/',
    'Insights & Articles',
    'Field notes for estimators, superintendents and project teams planning welding work.',
    'welder',
  ],
  [
    '/contact/',
    'Request a Quote',
    'Send a bid invitation, request documentation or discuss a field repair with Kings Mobile Welding.',
    'rig',
  ],
  [
    '/careers/',
    'Work With Kings',
    'We welcome résumés from field welders, fitters and helpers for future assignments. Tell us about your experience and travel availability.',
    'fabrication',
  ],
  [
    '/terms.html',
    'Terms of Use',
    'How to use our website, project examples and estimating information.',
    'steel',
  ],
  [
    '/privacy.html',
    'Privacy Notice',
    'How we handle inquiries, submitted files and website usage data.',
    'rig',
  ],
  [
    '/quote-request-received/',
    'Quote Request Received',
    'Thank you. Our team received your inquiry. For time-sensitive changes, contact us directly.',
    'rig',
    true,
  ],
  [
    '/404.html',
    'Page Not Found',
    'The address may have changed. Find the welding scope you need or get in touch with our team.',
    'rig',
    true,
  ],
].map(([url, title, intro, image, noindex]) => ({ url, title, intro, image, noindex, type: 'page' }))
export const all = [...pages, ...services, ...industries, ...projects, ...locations, ...blog]
for (const key of ['title', 'url'])
  assert.equal(new Set(all.map((p) => p[key].toLowerCase())).size, all.length, 'Duplicate ' + key)
