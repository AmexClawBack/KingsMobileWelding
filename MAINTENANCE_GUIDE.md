# Editing Kings Mobile Welding

Use Node 24 or 25. Install the lockfile with `npm ci`. Chrome and Playwright WebKit were used locally. Set CHROME_PATH for a different Chrome executable. If the engines are absent, use `npx playwright install chromium webkit`. Use `npm.cmd` or `npx.cmd` in PowerShell if scripts are blocked.

## Single sources

| Change | Edit |
| --- | --- |
| Navigation, order, menu groups, footer choices, quote label and route | `src/data/navigation.json` |
| Header markup, announcement and shared desktop/mobile navigation | `src/components/header.mjs` |
| Footer presentation | `src/components/footer.mjs` |
| Phone number | `src/data/company.json`, phone |
| Email | `src/data/company.json`, email |
| Legal and brand names, URL, headquarters, service availability, logo, social links, form endpoint, GA4 and optional announcement | `src/data/company.json` |
| Brand yellow, navy, sizing and type scale | `src/styles/tokens.css` |
| Typography and font faces | `src/styles/tokens.css`. A new font package also needs a build copy step and license. |
| Certifications strip | `src/data/certifications.json`. Review corresponding explanatory copy and PDF whenever status changes. |
| Client logos on the homepage and About page | `src/data/clients.json`, with matching approved WebP in `public/assets/img` |
| Interior lead and project detail photography | `src/data/photos.json`, keyed by the canonical path |
| Industry associations | `src/data/associations.json`, same asset convention |
| Service | `src/content/services/<slug>.json` |
| Industry | `src/content/industries/<slug>.json` |
| Project | `src/content/projects/<slug>.json` |
| Blog article | `src/content/blog/<slug>.json` |
| Location page | `src/content/locations/<slug>.json` |
| Estimating advice by sector | `src/data/estimating.json` |
| Homepage sections | `src/layouts/home.mjs` |
| Detailed collection templates | `src/layouts/collections.mjs` |
| Directory and standalone pages | `src/layouts/details.mjs` |
| Contractor guides | `src/data/guides.mjs` |
| Contact or career fields | `src/components/form.mjs` |
| SEO and schema | `src/components/seo.mjs` |
| Old URLs | `src/data/legacy.json`. Use final targets without a second redirect. |

The mobile and desktop designs share one primary nav tree. Footer references reuse primary destinations. Keep the first three core service IDs aligned with the short homepage card captions. Keep established mixed-case URL filenames as-is.

## Content workflow

1. Copy a similar record into the corresponding collection. The filename defines its address. Use a unique hyphenated slug and a distinct title and introduction. Keep the original file if its URL is valuable, or supply a direct redirect. Use only approved material.
2. Add a WebP photograph to `src/assets` and assign it to the page's `lead` in `src/data/photos.json`. A project may also have a `detail` slot for a second, distinct original. The `id` is the working filename without its extension. Set `source` to the stable original identity, `original` to its provenance reference, `alt` to what is visible, and `focal` to a pair of percentages. Set `type` to `owner` for approved archive material or `illustrative` for generated material. The `credit` for an illustration becomes its visible caption. The existing collection `image` fields still support the homepage and feed importer. The photo register controls interior rendering and sharing previews.
3. For projects set status, setting, documented location if available, challenge, work, services and industries. Reference exact filename stems and a supported topic. See `railroad-trestle.json`. Leave the city out when the source cannot establish it. New approved projects are listed automatically and become candidates for related links. No sitemap edit is required.
4. Articles use category, optional known date, intro and blocks with h, p or li followed by plain text. Locations use established .html paths. Before adding a location, demonstrate a distinct local need or project. Service and industry records take planning notes and a topic. New services appear in the directory even without a menu edit.
5. Use `npm run dev` and refresh after a change. Run `npm test` before review. Read errors for invalid references, metadata and image paths. Commit source and updated review data together. Do not push or publish without authorization.

See the [final QA evidence](reports/final/README.md) and [release procedure](reports/final/RELEASE.md). Run `node tests/clients.mjs` after a build to verify the 18-logo inventory at nine widths. Update its expected count and the artwork inventory together when the approved list changes.

Use `npm run check:photos` after building to check rendered photo slots, sharing metadata and asset derivatives. Use `npm run review:photos` for URL-labeled contact sheets and a list of perceptual matches to inspect. Give a crop, mirror or re-encode the same source ID as its original. Assign project evidence to its documented case before selecting any general service or article photos. Directory entries link to detail pages without showing their photos. The package script requires all interior lead slots to pass.

For client artwork, confirm the company name and approval, trim empty margins and retain the source colors and alpha channel. Export an optimized WebP without upscaling, add the same filename stem and company name to `src/data/clients.json`, then review both client grids at mobile and desktop widths. Keep association artwork in its separate dataset.

## CMS and files

The administrator URL and GitHub OAuth settings remain in `public/blog/admin`. Editors publish to the pre-existing external GitHub blog. The unchanged sync workflow brings Atom to `assets/feed.xml` on main. Run `npm run cms:import` to list entries. To import a selected, approved post, run `npm run cms:import -- assets/feed.xml post-slug Bridge bridge "Bridge Welding"` with the actual slug, topic, local image stem and category. The command writes one record and replaces an existing file of that slug. Review the diff, especially links, embedded media, tables and headings. The importer intentionally reduces HTML to text blocks. Route editorial changes through review before the static build. The external About editor still writes about.md on the external repository.

The statement is a checked-in download. For changed contact information or credentials, review `scripts/statement.py` and run `python scripts/statement.py` with ReportLab and Pillow. Inspect the single-page output and rebuild. Never add insurance, tax or bank files. Use the private onboarding process.

## Verification commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Build, watch and preview on loopback port 4173 |
| `npm run build` or `npm run sitemap` | Production static files, redirect map, feeds, sitemap and manifest |
| `npm run preview` | Serve the last build with redirects, no automatic refresh |
| `npm run check:content` | Validate records and references |
| `npm run check:photos` | Verify exclusive interior photos, captions, share previews and responsive derivatives |
| `npm run review:photos` | Write photo contact sheets and similarity candidates outside the public build |
| `npm run check` | Rebuild and check HTML, links, assets, metadata, structured data, duplicates and XML |
| `npm run check:links`, `check:duplicates` or `check:seo` | Same full crawler against the last build |
| `npm run check:external` | Refresh public URL results. Run the crawler afterwards. No form posts. |
| `npm run test:inheritance` | Isolated rebuild with temporary component overrides |
| `npm run test:responsive` or `npm run test:a11y` | Browser matrix, axe, navigation, forms and video |
| `npm run test:pages` | Two viewport checks of every generated site page |
| `npm run test:performance` | Local Lighthouse runs and full page captures. Close competing tasks first. |
| `npm test` | Build, crawl, inheritance, responsive, accessibility and all-page browser tests |

Run from the project root. The first build encodes assets and takes longer. The audit CSV files describe the original snapshot. The link check, internal links, redirects and sitemap regenerate from the current build. See `ARCHITECTURE.md` for controlled deployment and rollback.
