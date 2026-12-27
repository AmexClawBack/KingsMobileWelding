import { co, core, groups, featured } from '../content.mjs'
import { quote, more, label, strip, cards, logos, photo, map, list, esc } from '../components/shared.mjs'
export function home() {
  return `<section class="hero">
 <picture class="poster"><source media="(max-width: 700px)" srcset="/assets/video/kings-hero-mobile.webp"><img src="/assets/video/kings-hero-desktop.webp" fetchpriority="high" width="1280" height="600" alt=""></picture>
 <video muted loop playsinline preload="none" aria-hidden="true"></video>
 <div class="wrap hero-copy">
 ${label(co.city + ', VA  /  Available Nationwide')}
 <h1>Certified Field <br>Welding for Heavy <br>Construction</h1>
 <p>Structural steel, bridge and pile welding for contractors across all 50 states.</p>
 <div class="actions">${quote()}${more('View Projects', '/past-performance/')}</div>
 </div><button type="button" class="play" hidden aria-label="Play background video"><span></span></button>
 </section>${strip()}
 <section class="wrap core"><div class="split"><div>${label('What we do')}<h2>Core Capabilities</h2></div>${more('All Capabilities', '/services/')}</div>
 ${cards(core.slice(0, 3), ['Structural Steel', 'Bridge Welding', 'Deep Foundations'])}</section>
 <section class="feature">${photo(featured.image, 'Railroad trestle and crew at the Chesapeake jobsite', false, '(max-width:680px) 100vw, 61vw')}<div>${label('Featured Project')}<h2>${esc(featured.title)}</h2><p>${esc(featured.location)}</p>${more('View Project', featured.url)}</div></section>
 <section class="wrap space"><div class="split"><div>${label('Who we serve')}<h2>Industries</h2></div>${more('All Industries', '/industries/')}</div><div class="markets">${groups.map(([name, items], i) => `<div><h3>${esc(name)}</h3>${list(i === 1 ? [items[0], items[3], items[4], items[5]] : items.slice(0, 4))}</div>`).join('')}</div></section>
 <section class="band"><div class="wrap twin">${photo('field', 'Field welder fitting steel in the fabrication area')}<div>${label('Qualifications & safety')}<h2>Before the First Weld</h2><p>Check our welding qualifications against your project specifications. Request insurance records, safety information and a prequalification package for your bid.</p>${more('Review Qualifications', '/qualifications/')}</div></div></section>
 ${logos()}<div class="pale">${map()}</div>`
}
