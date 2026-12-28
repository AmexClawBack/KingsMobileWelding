# Final review | 28 December 2026

The candidate is on `fix/interior-photography`. Production remains on `e594f0094c2aeb81a1152b818b44291fdb85fee0` as of this review. Publication and Cloudflare activation each require owner authorization. See the [release and rollback procedure](RELEASE.md).

## Photography and clients

The [original review](../post-launch/README.md) and [selection history](../post-launch/image-selection.json) describe the recovered snapshot at `b1e6bf12db19708284ae004ef7d5586c00ea51db`. The [current register](../POST_LAUNCH_PHOTOS.csv) and the contact sheets below describe the final assignments.

| Interior group | KMW leads | AI leads | Total |
| --- | ---: | ---: | ---: |
| Main interior pages including confirmation and 404 | 7 | 8 | 15 |
| Services | 29 | 31 | 60 |
| Industries | 8 | 20 | 28 |
| Project profiles | 6 | 0 | 6 |
| Locations | 0 | 17 | 17 |
| Articles | 14 | 41 | 55 |
| Guides | 0 | 4 | 4 |
| Total | 64 | 121 | 185 |

Three additional KMW details bring the total to 67 original photographs and 121 labeled AI illustrations. All 188 interior photos have distinct source IDs, original references, file hashes and alt text. Five source photographs also appear on the exempt homepage. The [perceptual scan](photo-similarity.csv) flagged no matches, including mirrored and center-cropped comparisons. All 1,104 referenced responsive derivatives passed. The blog retains 55 article links.

I reviewed the contact sheets against page subjects and inspected questionable scenes at larger sizes. The heavy civil page had a watermarked bumper collage. It now uses a KMW field welder by the waterway. The Virginia DOT article showed an implausible steel-to-concrete pier transition. It now uses a KMW bridge joint crew. Neither image is presented as evidence of a named agency contract. Both former files are preserved [outside the release](../post-launch/superseded/). No new AI images were generated. Of 130 previously generated images, nine are now unused. This visual review assesses editorial suitability. It does not certify engineering designs or work procedures.

[01](photo-contact-01.jpg) · [02](photo-contact-02.jpg) · [03](photo-contact-03.jpg) · [04](photo-contact-04.jpg) · [05](photo-contact-05.jpg) · [06](photo-contact-06.jpg) · [07](photo-contact-07.jpg) · [08](photo-contact-08.jpg)

The [18 client logos](../POST_LAUNCH_LOGOS.json) include all 12 supplied additions. The Home and About grids passed loading, order, name, aspect-fit and bounds checks at nine widths from 320 to 1440 pixels. Review [Home mobile](clients-home-390.jpg), [Home desktop](clients-home-1440.jpg), [About mobile](clients-about-390.jpg) and [About desktop](clients-about-1440.jpg).

## Local QA

- Node 25.9.0 and a fresh production build. 186 rendered pages, 184 sitemap URLs, two noindex utility pages and the separate CMS launcher. Unique titles, descriptions and canonicals on all 186. All interior lead images matched social previews and the applicable JSON-LD graphs. The crawl validated sitemap membership, index directives, internal links and fragments, assets, article and service types, breadcrumbs and organization data. The deepest indexed page was two links from the homepage.
- [22,109 records](../../LINK_CHECK_REPORT.csv) across 2,835 local requests with zero internal errors or broken assets. Expected negative tests include retired PDFs and unknown pages. The [Census guide](https://www.census.gov/naics/) returned 403 to the earlier automated checker. Normal Chrome 159 returned 200 and rendered the NAICS Search controls. Its original 403 is retained with the successful browser result in the [external record](../external.json).
- [195 responsive samples and 26 axe scans](../browser.json) across Chrome and WebKit with no reported issues. [186 pages at 375 and 1280 pixels](../all-pages.json) had zero issues. Navigation, keyboard dismissal, video, form retry, blog filtering and local analytics mocks passed. Automated checks do not measure actual search ranking or substitute for a field-device audit.
- Quote and career forms post multipart data to the configured Formspree endpoint. Mock tests covered required fields, two attachments, unsupported extensions, too many files, oversized files, combined size, 413, 429, validation and network errors, resubmission, quote confirmation and the inline career thank-you. Ten files maximum, 25 MB each, with a 100 MB request budget including overhead and a 30-second timeout. The file-size precheck cannot know final header overhead. Leave room for form fields and headers. See [Formspree limits](https://help.formspree.io/articles/building-your-form/file-uploads/). No live form was submitted. Account upload eligibility, storage and recipient delivery remain unverified.

## Home performance

Lighthouse 13.9.1 measured local lab performance. The performance median uses three fresh runs. All six new profiles scored 100 for accessibility, best practices and SEO.

| Profile | Earlier baseline | Recovered single run | Fresh runs | Median | Median LCP | Median CLS |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Desktop | 100 | 100 | [100](lighthouse/desktop.json), [100](lighthouse-2/desktop.json), [100](lighthouse-3/desktop.json) | 100 | 429 ms | 0.00047 |
| Mobile | 85 | 97 | [93](lighthouse/mobile.json), [94](lighthouse-2/mobile.json), [97](lighthouse-3/mobile.json) | 94 | 2,568 ms | 0.00009 |

Mobile performance is nine points above the earlier baseline and three below the recovered single run. Mobile total blocking time varied from 25 to 232 ms. Median mobile LCP was within one millisecond of the recovered measurement. Page transfer remained approximately 3.60 MB desktop and 2.49 MB mobile. See [earlier measurements](../post-launch/performance.md). Real-user performance and search indexing have not been measured.

## Live aliases and the local release

[All 1,352 legacy paths and their 200 destinations](live-redirects.csv) were freshly checked without following redirects. Six currently issue the intended direct 301. Another 56 first add a trailing slash, 1,264 return 200 and 26 return 404. This leaves 1,346 paths short of the direct-301 policy. The 26 are case variants of seven industry destinations. A case-insensitive checkout cannot represent competing filenames, so the static package contains recovery logic on the 404 page. Browser recovery still begins with an HTTP 404 on these paths.

| Destination under /industries/ | Live 404 aliases |
| --- | ---: |
| Commercial-Industrial | 3 |
| DOT-Infrastructure | 3 |
| marine-construction | 4 |
| Retail-Build-Out-Companies | 7 |
| Signage-Structural-Systems | 3 |
| Solar-Utility | 3 |
| Waste-Industrial | 3 |

All 26 recovered correctly with a query and fragment in the package browser test. The revised article lookup handles eight historical URL forms. All 1,352 local mappings returned a direct 301 to a 200 destination. Wrangler 4.177.0 compiled the configured Worker in dry-run mode. Miniflare ran its bundle against a mock origin and passed 2,704 GET/HEAD checks and 190 pass-through checks. No production account, DNS or routing changes were made. Check the current Cloudflare route owner, proxied status and quota before activation.

The 2,039-file package contains the 1,469-file build plus 566 HTML shortcuts, three legacy asset aliases and the retained feed workflow. Verification matched the domain, .nojekyll, managed feed and workflow to origin/main. Both PDF paths serve the same approved capability statement. The package excluded the review reports, development tools, tests and private documents. The existing CMS config and feed workflow are intentional. The reviewed package digest from `tests/verify-package.mjs` is `fb7d3a3b5fe0ffdc4ca738d13a43b97096973e8877a89f99ffa97373726abe24`.
