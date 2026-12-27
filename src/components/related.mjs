import { by, projects, services, industries, blog, featured } from '../content.mjs'
import { label, list, heading } from './shared.mjs'

const preferred = {
  Bridge: 'bridge-welding-remediation',
  Steel: 'structural-steel-welding',
  Commercial: 'commercial-welding',
  Foundations: 'deep-foundation-welding-support',
  Industrial: 'industrial-welding',
  Marine: 'marine-construction-welding',
  Power: 'transmission-pole-tower-welding',
  Water: 'hydraulic-steel-structures',
  Rail: 'railcar-securement-welding',
}
const relatedByName = [
  [
    /solar|coupon|roof-steel/,
    [
      'steel-coupon-removal',
      'roof-steel-modifications',
      'steel-joist-repair-reinforcement-welding',
      'structural-steel-welding',
    ],
    ['Solar-Utility', 'mechanical-hvac'],
  ],
  [
    /joist|rtu-|hvac|roofing/,
    ['steel-joist-repair-reinforcement-welding', 'roof-steel-modifications'],
    ['mechanical-hvac', 'Solar-Utility'],
  ],
  [
    /ladder|bollard|signage|billboard|gate-repair/,
    ['fixed-ladder-installation', 'bollard-installation', 'field-fabrication'],
    ['facilities-maintenance', 'Signage-Structural-Systems'],
  ],
  [
    /lock-|locks|hydro|flood|hydraulic/,
    ['hydraulic-steel-structures', 'cofferdam-welding', 'sheet-pile-welding'],
    ['locks-dams', 'hydroelectric', 'flood-control'],
  ],
  [
    /trestle|railroad|pile|casing|driving|foundation/,
    [
      'field-pile-splice-welding',
      'h-pile-splice-welding',
      'pipe-pile-splice-welding',
      'casing-pipe-welding-support',
    ],
    ['deep-foundation-contractors', 'pile-driving-contractors'],
  ],
  [
    /bridge|highway|\bdot\b/,
    ['bridge-welding-remediation', 'bridge-expansion-joint-welding'],
    ['DOT-Infrastructure', 'railroad-bridge-contractors'],
  ],
  [
    /energy|transmission|substation|weathering/,
    ['steel-transmission-pole-repair', 'weathering-steel-welding', 'substation-structural-welding'],
    ['electric-transmission', 'substations'],
  ],
]
function related(p, collection) {
  const group = relatedByName.find(([rx]) => rx.test(p.slug.toLowerCase()))
  const direct = collection === industries ? p.industries : p.services
  const ids = direct || group?.[collection === industries ? 2 : 1] || []
  let entries = ![services, industries].includes(collection) ? [] : ids.map((s) => by(collection, s))
  if (collection === services) entries.push(by(services, preferred[p.topic]))
  const matches = collection.filter((v) => v.topic === p.topic)
  if (collection === projects)
    entries = projects.filter(
      (q) =>
        q[p.type]?.includes?.(p.slug) ||
        q.services.some((s) => ids.includes(s)) ||
        (p.topic === 'Marine' && q === featured),
    )
  if (collection === blog) {
    const words = (s) =>
      s
        .toLowerCase()
        .split('-')
        .filter(
          (w) =>
            w.length > 3 &&
            ![
              'support',
              'contractor',
              'field',
              'welding',
              'contractors',
              'steel',
              'services',
              'structural',
              'mobile',
              'when',
              'what',
              'kings',
            ].includes(w),
        )
    const terms = words(p.slug)
    const score = (q) => words(q.slug).filter((w) => terms.includes(w)).length
    entries = blog.filter((q) => score(q) && q.topic === p.topic).sort((a, b) => score(b) - score(a))
    if (p.slug.toLowerCase().includes('solar'))
      entries = blog.filter((v) => v.category === 'Renewable Energy')
  }
  return [...new Set([...entries, ...matches])]
    .filter((q) => q !== p)
    .slice(0, collection === projects ? 2 : 3)
}
export function resources(p) {
  const job = related(p, projects),
    articles = related(p, blog)
  return `<aside class="resources">${label('Related work')}${[
    [services, 'Capabilities'],
    [industries, 'Industries'],
  ]
    .map(([arr, title]) => heading(title) + list(related(p, arr)))
    .join(
      '',
    )}${job.length ? heading('Projects') + list(job) : ''}${articles.length ? heading('Further Reading') + list(articles) : ''}</aside>`
}
