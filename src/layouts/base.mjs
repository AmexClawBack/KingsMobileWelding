import { co } from '../content.mjs'
import { header } from '../components/header.mjs'
import { footer } from '../components/footer.mjs'
import { seo, breadcrumbs } from '../components/seo.mjs'
import { pagePhoto, callout, label, esc } from '../components/shared.mjs'
import { home } from './home.mjs'
import { inside } from './details.mjs'
const tags = {
  services: 'Capabilities',
  industries: 'Industries',
  locations: 'Service areas',
  projects: 'Project profile',
  guides: 'Contractor resources',
}
export function render(p, v) {
  const root = p.url === '/',
    contact = ['/contact/', '/careers/'].includes(p.url)
  const script = (file) => `<script defer src="/assets/${file}.js?v=${v}"></script>`
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 ${seo(p)}<meta name="theme-color" content="#07121E"><link rel="icon" href="/assets/img/favicon-32.png"><link rel="apple-touch-icon" href="/assets/img/favicon-180.png">
 ${root ? '<link rel="preload" as="image" href="/assets/video/kings-hero-mobile.webp" media="(max-width:700px)" fetchpriority="high"><link rel="preload" as="image" href="/assets/video/kings-hero-desktop.webp" media="(min-width:701px)" fetchpriority="high">' : ''}
 <link rel="preload" href="/assets/teko-700.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/assets/site.css?v=${v}">
 <script defer src="/assets/site.js?v=${v}" data-ga="${co.analytics}" data-origin="${co.url}"></script>
 ${contact ? script('forms') : root ? script('video') : ''}</head><body>
 ${header()}<main id="main">${root ? home() : `${breadcrumbs(p)}<section class="intro${p.photos.lead ? '' : ' intro-text'}"><div>${label(p.category || tags[p.type] || co.brand)}<h1>${esc(p.title)}</h1><p>${esc(p.intro)}</p></div>${pagePhoto(p.photos.lead, 'lead', '(max-width: 700px) 100vw, (max-width: 960px) 42vw, 45vw')}</section>${inside(p)}`}${p.noindex || contact ? '' : callout()}</main>${footer()}</body></html>`
}
