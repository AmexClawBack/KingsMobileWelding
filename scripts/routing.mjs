// Pure routing shared by the local HTTP server and the optional edge module.
export function permanent(url, redirects, canonical) {
  const key = decodeURIComponent(url.pathname)
  const slug = url.searchParams.get('slug')
  if (slug && /^\/(?:blog\/)?posts(?:\/|\.html|\/index\.html)?$/.test(key) && /^[a-z0-9-]+$/.test(slug)) {
    const dest = '/blog/posts/' + slug + '/'
    if (canonical.has(dest) || redirects[dest]) {
      const params = new URLSearchParams(url.search)
      params.delete('slug')
      return (redirects[dest] || dest) + (params.size ? '?' + params : '')
    }
  }
  if (Object.hasOwn(redirects, key)) return redirects[key] + url.search
  return null
}
