# Architecture and controlled release

## Why this build

The host serves prebuilt files. The source was a mix of manually authored HTML, generated blog files and a different repository’s Sveltia configuration. Astro and Eleventy can generate static pages. Neither would remove the custom decisions around legacy file URLs, case, the separate feed or permanent routing at the edge. A Node build with native modules, typed content checks at runtime and small HTML rendering functions preserves the deployed path shapes, requires no application server in production and adds no browser runtime dependency. There is no client-side layout fetch. A larger editorial team needing visual previews or a unified CMS could justify revisiting the choice.

## Build path

1. `src/content.mjs` reads the company record and collections, validates slugs, topics, references and media, and exposes the page list. Guides are in `src/data/guides.mjs`. The slug is the filename. All service and industry pages and articles are linked from their directories. A project supplies its service and industry IDs. New projects join both the portfolio and the related-work selection.
2. `src/layouts/base.mjs` assembles the document, shared metadata, header, content and footer. `home.mjs` holds the homepage. `collections.mjs` renders articles, cases, services, industries and locations. `details.mjs` handles directories, corporate pages, procurement, qualifications, safety, legal notices and form entry points. `src/components/related.mjs` matches explicit references, topic and relevant phrases.
3. `scripts/build.mjs` rebuilds dist from public inputs. It copies the existing CNAME and .nojekyll verbatim, assembles the stylesheet, copies licensed WOFF2 assets, versions shared resources, renders HTML and generates the root sitemap, feeds, robots, review manifest and redirect CSV. Builds are local and use no remote content. Private document patterns fail the public-input check. Review all other files manually for sensitive content.
4. `scripts/images.mjs` renders AVIF and WebP at up to 480, 880 and 1400 pixels, retaining the original aspect ratio. The cache keys include source bytes. Clear only the disposable .cache folder if encoder settings change. The HTML reserves media space and CSS handles cropping. The original assets are recoverable from the baseline tag. `reports/PHOTO_SOURCES.json` maps the working files to those paths.
5. `scripts/server.mjs` serves only dist on loopback with exact-case checks, compressed text, range support, 404 semantics and permanent redirects. `scripts/routing.mjs` is shared with the optional edge handler. `reports/manifest.json` and all testing outputs stay outside dist.

## Integration boundaries

- The existing scheduled [feed workflow](.github/workflows/sync-feed.yml) is unchanged. The CMS writes to AmexClawBack/AmexClawBack.github.io. It cannot directly edit this repository’s navigation, services or projects without a backend change. The feed importer provides an explicit review step. The public feeds are generated from the curated local collection to avoid republishing stale HTML. The former blog worker path serves a retirement script to unregister stale article caching after an approved deployment.
- The existing vendor and career forms use the same Formspree endpoint and multipart format. AJAX handles the success state. Native forms retain a provider submission path with JavaScript disabled. The live GA4 integration is gated to the canonical origin. No user inputs enter custom analytics events.
- Production uses the root of the main branch with GitHub Pages and the existing Cloudflare configuration. The source branch contains the editable site and review material. The live branch contains the packaged public files and the existing scheduled feed workflow. Continue to treat both branches as public.

## Production release

On 27 December 2026 the owner authorized publication. [GitHub Pages run 52156180963](https://github.com/AmexClawBack/KingsMobileWelding/actions/runs/52156180963) successfully deployed commit e594f00, built from 78bdec5. Only generated public files, legacy URL support and the original feed workflow were included. The custom domain file, .nojekyll, feed job and job-managed assets/feed.xml retained their previous bytes. The new blog/feed.xml comes from the site build.

GitHub Pages serves the legacy HTML shortcuts with canonical links, immediate refresh, a direct link and JavaScript for query strings, article lookups and fragments. The former video, statement and sitemap paths serve copies. The error page handles case-only variants that cannot coexist on Windows. A static shortcut is an HTTP 200 response. Case-only recovery can first return 404. The 301s in REDIRECT_MAP.csv describe the local preview and optional edge routing policy. No edge rules, DNS or hosting settings changed. A future owner-approved edge deployment could serve HTTP 301s using scripts/edge.mjs and the generated manifest.

## Future approved updates

1. Fetch origin and verify the live branch tip against the most recent successful release. Inspect intervening changes, particularly the scheduled feed, integration files and any new articles. Keep the prior known-good commit ID for rollback.
2. Use a clean source checkout with Node 24 or 25. Run npm ci, npm test and npm run test:performance. Check the site and confirm credentials, permissions and links for any updated content.
3. Run node scripts/package-pages.mjs from the checkout root. It creates a new folder inside .work from dist, the manifest and origin/main. Run node tests/pages-release.mjs followed by the exact folder printed by the packager. Use the same source checkout for both commands. The test serves the package through intercepted browser requests without sending inquiries.
4. For an authorized release, stage just the printed folder as the complete root of a new Git tree with an isolated index. Preserve binary files and line endings. Review changes against origin/main and verify the host files and workflow are unchanged. Create a single commit with the verified production tip as parent. Push that commit to refs/heads/main without force. If main has changed, review its changes and package again. Never publish the enclosing .work directory, reports or the source checkout.
5. Confirm the Pages run succeeded and the live domain shows the release. Verify redirects, videos, form display, the public PDF, article and CMS paths, expected 404s, sitemap and indexing. Keep tests read-only on production.

## Rollback

For future releases, publish a new forward commit containing the last verified safe release tree, retaining any newer managed feed and domain settings. Verify the resulting Pages deployment and health checks. The first verified redesigned release is e594f00. The pre-redesign tags kmw-before-site-rebuild and kmw-pre-redesign-8e9733a are for private recovery and comparison. Their old trees include sensitive documents and backups. If the original layout must be restored, sanitize and test it in isolation before publishing. Do not revert directly to a historical raw tree.
