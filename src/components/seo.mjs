import { co, all } from '../content.mjs'
import { esc, link } from './shared.mjs'
import { primaryImage } from '../photos.mjs'
const parents = {
  services: '/services/',
  industries: '/industries/',
  projects: '/past-performance/',
  blog: '/blog/',
  guides: '/procurement/',
  locations: '/areas/',
}
function trail(p) {
  const parent = all.find((v) => v.url === parents[p.type])
  return [{ url: '/', title: 'Home' }, ...(parent ? [parent] : []), p]
}
export const breadcrumbs = (p) =>
  `<nav class="crumbs wrap" aria-label="Breadcrumb">${trail(p)
    .slice(0, -1)
    .map((item) => link(item.title, item.url))
    .join('<span>/</span>')}<span>/</span><span aria-current="page">${esc(p.title)}</span></nav>`
export const description = (p) => {
  if (p.intro.length <= 165) return p.intro
  const first = p.intro.split('. ')[0]
  return first.length > 68 && first.length < 165
    ? first + '.'
    : p.intro.slice(0, 156).replace(/\s+\S*$/, '') + '…'
}
export function seo(p) {
  const lead = p.photos.lead
  const preferred = lead && primaryImage(lead)
  const canonical = co.url + p.url,
    image = preferred ? co.url + preferred.path : p.url === '/' ? co.url + '/media/' + p.image + '-880.webp' : undefined,
    title = p.title + ' | ' + co.brand
  const desc = description(p),
    business = co.url + '/#organization',
    site = co.url + '/#site',
    page = canonical + '#page'
  const graph = [
    {
      '@type': 'Organization',
      '@id': business,
      name: co.name,
      url: co.url,
      telephone: co.phone,
      email: co.email,
      logo: co.url + co.logo,
      sameAs: Object.values(co.social),
      address: {
        '@type': 'PostalAddress',
        addressLocality: co.city,
        addressRegion: co.state,
        addressCountry: 'US',
      },
      areaServed: { '@type': 'Country', name: 'United States' },
    },
    { '@type': 'WebSite', '@id': site, url: co.url, name: co.brand, publisher: { '@id': business } },
    {
      '@type': 'WebPage',
      '@id': page,
      name: p.title,
      description: desc,
      url: canonical,
      isPartOf: { '@id': site },
      image,
    },
  ]
  if (p.url !== '/')
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: trail(p).map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.title,
        item: co.url + item.url,
      })),
    })
  if (p.type === 'services')
    graph.push({
      '@type': 'Service',
      name: p.title,
      description: desc,
      provider: { '@id': business },
      areaServed: { '@type': 'Country', name: 'United States' },
      url: canonical,
    })
  const isArticle = ['blog', 'projects', 'guides'].includes(p.type)
  if (isArticle)
    graph.push({
      '@type': 'Article',
      headline: p.title,
      mainEntityOfPage: { '@id': page },
      description: desc,
      image,
      author: { '@id': business },
      publisher: { '@id': business },
      datePublished: p.date,
    })
  return `<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canonical}">
 ${p.noindex ? '<meta name="robots" content="noindex">' : ''}<meta property="og:type" content="${isArticle ? 'article' : 'website'}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canonical}">${image ? `<meta property="og:image" content="${image}">` : ''}<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">
 ${lead ? `<meta property="og:image:width" content="${preferred.width}"><meta property="og:image:height" content="${preferred.height}"><meta property="og:image:alt" content="${esc(lead.alt)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${esc(lead.alt)}">` : ''}
 <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>`
}
