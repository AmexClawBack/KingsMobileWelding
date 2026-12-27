# Kings Mobile Welding | Baseline review

Source ed092a3, observed 27 December 2026. Clean local main was one article behind origin. Tags kmw-pre-redesign-8e9733a and kmw-before-site-rebuild preserve both. No publication. A direct public GET found Cloudflare and X-GitHub-Request-Id headers. The repository has a Pages CNAME, .nojekyll and no deployment workflow. Treat this as a GitHub Pages origin behind Cloudflare pending account verification. No account or DNS changes.

| Priority | Observation | Treatment on development branch |
| --- | --- | --- |
| Critical | W-9 and COI stored under assets/docs. Contents and public responses deliberately unexamined. | Exclude from artifact. Request through procurement. Review prior history, live access and caches separately with owner. |
| High | Both live and checked-in root sitemap contain 177 entries. Blog map has 39. 211 distinct across maps. /about/ returned 404 while /about worked. Bridge service missing from root map. Old consulting, pressure piping and training URLs in XML. | Generate indexable pages only. Retire unsupported scopes. See URL and redirect tables. |
| High | 87 dated backup files, 246 HTML files including CMS and two empty include files. Contact matches exactly. Industrial service matches Commercial-Industrial. Two marine sheet pile articles share 93% of five-word sequences. | Reconcile by intent, use explicit destinations, keep a real error page. No Search Console or traffic export supplied. |
| High | Homepage asks for kings-hero-mobile.mp4 but tracked file has a space and (1). Desktop render has baked-in blur. | Separate cuts and posters. Original file identities in Git. |
| High | Onboarding includes public document routes, developer prompts and conflicting claims. Location boilerplate mentions pressure work. | Scope-based qualifications, owner review of credentials, request-only private files. |
| Medium | Inconsistent geography, regional copy and boilerplate city pages. | National availability for all sizes and durations. Preserve useful regional information. |
| Medium | Terms and privacy end in ellipses. | Replace placeholders with brief operational notices. Owner should review prior to publication. |

See reports/FILE_INVENTORY.csv for every tracked source, including HTML, downloads, forms, code, styles, structured data, and configuration. SIMILARITY.csv lists pairs above 0.18 Jaccard after removing common site furniture, normalizing whitespace, case and punctuation and building distinct five-word sequences. Similarity flagged pages for review, not automatic removal. EXTERNAL_INVENTORY.csv records historical targets without queries. Before scores and captures are in reports/before.
