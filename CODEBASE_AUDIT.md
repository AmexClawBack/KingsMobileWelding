# Code and integration review

The baseline is manually maintained HTML with mixed directory and file routing. No package manager, generator or server routing rules were present. One hourly and main-push workflow pulls a feed from amexclawback.github.io into assets/feed.xml. It does not generate local post pages. The shipped Chirpy scripts, theme, service worker and data coexist with hand-edited pages. No active repository instructions were present.

- High. 190 style blocks, 935 style attributes, 204 untyped inline scripts and 585 nav elements across the baseline HTML. Header and footer include files are empty. Several page variants disagree on qualification copy and links. Replace manually copied layouts with build-time components.
- High. Sveltia at /blog/admin/ authenticates against a Workers base URL with GitHub backend AmexClawBack/AmexClawBack.github.io, branch main, _posts and about.md. This is a different repository. Preserve config and separate publication from importing approved content. Do not redirect authentication to this branch.
- High. Contact variants and careers post to Formspree mwprebdr. Multiple JS helpers intercept clicks. Preserve multipart submission, add a native fallback and mock-only regression checks. Confirm attachment support with the owner.
- Medium. GA4 G-40G6PQSXY3 found. No Search Console HTML token or verification file found. DNS/account verification unknown. Preserve domain and GA property. No private analytics or backlink data available.
- Medium. Root 404 used document.write and a post query redirect. Blog has a second error route. Serve a real 404, support legacy paths and remove duplicate index entries.
- Medium. Mixed case paths, duplicate layouts, stale JSON filenames, oversized photographs and unversioned shared assets. Emit one static artifact from approved inputs with exact-case validation. See ARCHITECTURE.md and automated checks for implementation.

The inventory captures the historical state. Never serve the repository root or the audit directory.
