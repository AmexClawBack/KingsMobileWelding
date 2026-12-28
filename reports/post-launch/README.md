# Kings Mobile Welding post-launch review

This is the original recovery snapshot. See the [final review](../final/README.md) for the two later photo replacements, revised counts and new test results.

The [local preview](http://127.0.0.1:4173/) is on `fix/interior-photography`, based on editable source commit `5251ffa`. The live GitHub Pages branch still points to `e594f00`. The home page's existing hero, video, photography, brand and navigation are included in the preview alongside the expanded client grid.

## Photography and client artwork

- The production sitemap lists 184 canonical URLs. Each returned HTTP 200, with a distinct title and description. The 183 indexed interior pages had 260 main-content photo placements using 38 paths, with 256 empty alt attributes in the recheck. The blog index had 56 placements. The preview has 185 interior pages including the confirmation and 404 pages, with 188 photo placements and 185 exclusive leads. Each of the 55 article links remains available on the blog index. The separate CMS launcher was checked as a noindex utility.
- All 38 existing working originals remain byte-for-byte intact. One bridge expansion joint shot previously appeared in a wide crop and a taller crop. The project page uses the wide version. The taller version remains recoverable at its existing asset path.
- The built-in ImageGen tool produced 130 images. The preview includes 122 of them, with a visible AI-generated credit. The 66 KMW photo placements include 27 originals at the same page and slot, seven reassigned working originals, 27 recovered archive originals and five owner uploads. All six project profiles use KMW archive photography. The register records each original path. The owner-upload review included the recovered HEIC previews. The `night-welding.heic` image remains unused because the structure and assignment could not be established visually.
- The client grid has 18 logos on both the homepage and About page. It uses the six previously approved logos and the 12 supplied logos. The artwork inventory records filenames, dimensions and provenance.

| Review material | File |
| --- | --- |
| Installed photo register | [POST_LAUNCH_PHOTOS.csv](../POST_LAUNCH_PHOTOS.csv) |
| Before inventory and changes by page | [Baseline placements](baseline-photos.csv), [assignments](photo-assignments.csv) |
| URL-labeled contact sheets | [01](photo-contact-01.jpg), [02](photo-contact-02.jpg), [03](photo-contact-03.jpg), [04](photo-contact-04.jpg), [05](photo-contact-05.jpg), [06](photo-contact-06.jpg), [07](photo-contact-07.jpg), [08](photo-contact-08.jpg) |
| Perceptual review | [Similarity candidates](photo-similarity.csv) |
| Generated image provenance and prompts | [ImageGen sources](../POST_LAUNCH_IMAGEGEN.json), [selection record](image-selection.json) |
| Approved client artwork | [Logo inventory](../POST_LAUNCH_LOGOS.json) |
| Original and revised screenshots | [Blog before](before-blog-1440.jpg), [blog after](after-blog-1440.jpg), [client logos before](before-clients-390.jpg), [client logos after](after-clients-390.jpg), [coupon removal before](before-coupon-1440.jpg), [coupon removal after](after-coupon-1440.jpg) |
| Production audit and local links | [Live status](../POST_LAUNCH_LIVE.json), [local link results](../../LINK_CHECK_REPORT.csv), [local discovery](../INTERNAL_LINKS.csv), [external links](../external.json) |
| Legacy URLs | [Production and preview responses](redirects.csv) |
| Performance | [Transfer sizes and layout shifts](performance.md) |
| Counts and copy checks | [Summary](summary.json) |
| Maintenance | [Maintenance guide](../../MAINTENANCE_GUIDE.md) |

The final `npm test` run verified 22,113 link records, one-hop preview and Worker behavior for all 1,352 legacy mappings, and 1,102 photo derivatives. The responsive and accessibility matrix reported zero issues across 195 samples. The all-page browser check covered all 186 canonical pages at two widths. The static package passed the canonical, legacy and fragment tests. The photo similarity scan returned zero candidates, and the visual review identified no remaining duplicate photos.

## Redirects

The live read-only check covered 1,352 legacy routes with redirects disabled. It recorded 62 HTTP 301s, 1,264 HTTP 200s and 26 HTTP 404s. The live browser followed the `/about/`, `/services.html` and `/docs.html` HTML shortcuts and retained their queries and the tested procurement fragment. A random missing route returned a true 404. The Cloudflare email link decoded to the published address in the browser.

For an approved release, the [Wrangler route configuration](../../wrangler.redirects.jsonc) binds [the existing redirect Worker](../../scripts/edge.mjs) to `www.kingsmobilewelding.com/*` in the `kingsmobilewelding.com` zone. The Worker reads the generated route map from the verified build, redirects matching GET and HEAD requests to the final path, and forwards other requests to GitHub Pages. Its location header carries the query. Browsers retain the original fragment when the redirect has none. GitHub Pages fallback pages remain in the release package. Verify any existing Worker route on the proxied hostname before activating this configuration. [Cloudflare route documentation](https://developers.cloudflare.com/workers/configuration/routing/routes/)

The preview and packaged fallback can be reviewed locally. Production still serves its current Pages and Cloudflare configuration.

## Forms and external links

The quote and career tests intercept requests, exercise attachment limits and retry after a simulated provider error. The attachment limits follow Formspree's documented per-file, per-submission and request budgets. Production form delivery and account-specific settings require separate verification. [Formspree upload documentation](https://help.formspree.io/articles/building-your-form/file-uploads/)

Eight of nine external checks returned 200. The Census NAICS page returned 403 to the audit request and remains flagged as access-limited.
