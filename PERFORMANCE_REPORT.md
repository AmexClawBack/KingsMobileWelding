# Performance comparison

Local homepage, Chrome, Lighthouse 13.9.1, 27 December 2026. Scores are out of 100. These are individual cold lab runs, not field percentiles or guarantees.

| Profile | Performance | Accessibility | Best practices | SEO | LCP | Total blocking | CLS | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Original desktop | 99 | 100 | 96 | 100 | 0.32 s | 0 ms | 0 | 18.68 MB |
| Rebuilt desktop | 100 | 100 | 100 | 100 | 0.42 s | 0 ms | 0.00047 | 3.27 MB |
| Original mobile | 50 | 95 | 96 | 100 | 9.85 s | 1,356 ms | 0 | 18.62 MB |
| Rebuilt mobile | 97 | 100 | 100 | 100 | 2.57 s | 39 ms | 0.00009 | 2.50 MB |

The desktop run transferred approximately 82% less data and mobile 87% less. Desktop LCP increased by about 0.10 s. Mobile LCP improved by about 7.29 s but remained 0.07 s above the 2.5 s field target in the final lab run. A preceding mobile pass scored 94 with 2.57 s LCP. Scores vary with background load. The default mobile simulation and desktop 1350 × 940 profile use the same settings before and after, with a 40 ms desktop RTT, 10 Mbps throughput and CPU multiplier of one. Details in `tests/performance.mjs`.

The baseline was the ed092a3 homepage with local assets. The local baseline server served original files without a CDN. The new local server compresses text and supports ranges and caching. The redesigned build loads GA only on the canonical production origin. These delivery differences affect absolute results. No field data, private analytics or p75 INP was available. The public PageSpeed request returned HTTP 429 RESOURCE_EXHAUSTED. Total blocking time is a lab metric and does not establish INP. Run the [PageSpeed API](https://developers.google.com/speed/docs/insights/rest/v5/pagespeedapi/runpagespeed) against the real origin after release and compare field data when available.

## Implementation and remaining work

- Shared versioned stylesheet, three local WOFF2 files, one preloaded display face and native HTML navigation. No hydration or framework bundle. The quote script and video logic only load where used.
- AVIF and WebP with image sizes, reserved geometry, delayed offscreen images and responsive priority posters. One MP4 variant on entry. Full desktop video remains the largest single transfer.
- Confirm cache lifetimes, compression, MIME types and 206 responses on the approved host. Test mobile LCP with actual latency and analytics. Review poster and video scheduling again if p75 remains over budget. Avoid sacrificing the visibility of welding work for another nominal score improvement.
- `reports/before` and `reports/after` contain desktop and mobile JSON and JPEG captures. Full-page images were captured after scrolling for lazy content. Score measurement is separate. `npm run test:performance` refreshes the after run. With the baseline tag present, `node tests/performance.mjs --before` reads original public homepage assets from Git. Use `--screenshots` for captures only.
