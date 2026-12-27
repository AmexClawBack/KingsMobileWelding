import { co, nav, hq } from '../content.mjs'
import { link, logo, contacts, social, esc } from './shared.mjs'
const options = nav.main.flatMap(([label, url, groups]) => [
  [label, url],
  ...(groups || []).flatMap((group) => group[1].filter(Array.isArray)),
])
export const footer = () =>
  `<footer><div class="wrap"><div class="footer-grid"><div>${logo()}<p>Headquartered in ${esc(hq)}<br>${esc(co.coverage)}</p>${contacts()}</div>${Object.entries(
    nav.footer,
  )
    .map(
      ([title, items]) =>
        `<div><h2>${title}</h2>${items.map((i) => link(...(Array.isArray(i) ? i : options.findLast((o) => o[1] === i)))).join('')}</div>`,
    )
    .join(
      '',
    )}</div><div class="copyright"><span>© ${esc(co.name)}</span><div>${social()}</div></div></div></footer>`
