// Optional redirect Worker. Compile locally for review. Deployment requires separate approval.
// This file is outside dist and is not registered with the hosting provider.
import manifest from '../reports/manifest.json' with { type: 'json' }
import { permanent } from './routing.mjs'
const urls = new Set(manifest.pages.map((p) => p.url))
export default {
  async fetch(request) {
    const url = new URL(request.url)
    if (request.method === 'GET' || request.method === 'HEAD') {
      let dest
      try {
        dest = permanent(url, manifest.redirects, urls)
      } catch {
        return new Response('Bad request', { status: 400 })
      }
      if (dest) {
        url.pathname = dest.split('?')[0]
        url.search = dest.includes('?') ? dest.slice(dest.indexOf('?')) : ''
        return Response.redirect(url.href, 301)
      }
    }
    return fetch(request)
  },
}
