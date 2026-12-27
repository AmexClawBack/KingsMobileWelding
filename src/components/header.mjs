import { co, nav, services, industries, by, tel } from '../content.mjs'
import { logo, quote, link, esc, icon, more } from './shared.mjs'
const announcement = () => (co.announcement ? `<div class="notice">${esc(co.announcement)}</div>` : '')
const menuGroup = ([title, items], url) =>
  `<div><strong>${esc(title)}</strong>${items
    .map((item) => {
      if (Array.isArray(item)) return link(...item)
      const page = by(url === '/services/' ? services : industries, item)
      return link(page.title, page.url)
    })
    .join('')}</div>`
const primary = () =>
  nav.main
    .map(([name, url, groups]) =>
      groups
        ? `<details><summary>${esc(name)} ${icon('down')}</summary><div class="menu ${groups.length === 1 ? 'short' : ''}"><div>${groups.map((g) => menuGroup(g, url)).join('')}</div>${groups.length === 1 ? '' : more('All ' + name, url)}</div></details>`
        : link(name, url),
    )
    .join('')
export function header() {
  return `<a class="skip" href="#main">Skip to content</a>${announcement()}<header><div class="wrap mast">${logo()}<input type="checkbox" id="toggle" aria-label="Main menu" aria-controls="primary"><label class="toggle" for="toggle"><span></span></label><nav id="primary" aria-label="Primary">${primary()}${link('Call ' + co.phone, tel, 'mobile-call')}</nav><a class="phone" href="${tel}" aria-label="Call ${co.phone}">${icon('phone')}</a>${quote()}</div></header>`
}
