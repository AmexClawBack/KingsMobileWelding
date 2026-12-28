# Kings Mobile Welding release procedure

This procedure is for a future owner-approved release. The website is served from the root of `main` on GitHub Pages. The source branch contains review material and is unsuitable as a Pages root. Keep the DNS, hosting, email and feed configuration in place. The release and Worker are separate decisions.

## 1. Reproduce the candidate in isolation

Run these commands in PowerShell, with Git, Node 24 or 25 and Chrome installed. Begin from a new parent directory outside the working project. Substitute the full approved development SHA in the first line. Stop on any failed command. No credentials belong in the checkout.

```powershell
$approved = '<approved 40-character development SHA>'
$repo = 'https://github.com/AmexClawBack/KingsMobileWelding.git'
git clone -c core.autocrlf=false --branch fix/interior-photography $repo kmw-reviewed
Set-Location -LiteralPath .\kmw-reviewed
if ((git rev-parse HEAD) -ne $approved) { throw 'Review the changed source first' }
$base = git rev-parse origin/main
if ($base -ne 'e594f0094c2aeb81a1152b818b44291fdb85fee0') { throw 'Review production changes and the managed feed before repackaging' }
npm.cmd ci
.\node_modules\.bin\playwright.cmd install webkit
$env:KMW_REVIEW_OUTPUT = '.work/review-screens'
npm.cmd run check:content
npm.cmd test
node tests/clients.mjs
npm.cmd run review:photos
$env:KMW_REVIEW_OUTPUT = '.work/release-performance'
npm.cmd run test:performance
node scripts/package-pages.mjs
```

Use the exact, newly printed `.work/pages-…` directory for `$package` below. Do not select an older package by alphabetical order. Compare the printed digest with the reviewed candidate. Investigate any discrepancy, including platform-dependent line endings or encoder variation, before continuing.

```powershell
$package = (Resolve-Path -LiteralPath '.work/pages-REPLACE').Path
node tests/pages-release.mjs $package
node tests/verify-package.mjs $package
```

Verify all 186 pages, all 1,352 route decisions, the client grids and the approved public capability statement. The two PDF names must be byte-identical. The only workflow is the existing managed feed sync. Keep both the review files and the Worker bundle outside this directory.

## 2. Publish only after explicit authorization

Use a new, empty destination for every attempt. This creates a separate local clone with a production parent and no checked-out files. The candidate folder supplies its entire working tree. Do not copy the whole source repository. Keep the prior production SHA for rollback.

```powershell
$release = Join-Path $env:TEMP ('kmw-release-' + [guid]::NewGuid().ToString('N'))
git clone --no-checkout --single-branch --branch main $repo $release
if ($LASTEXITCODE -ne 0 -or (git -C $release rev-parse HEAD) -ne $base) { throw 'Production moved' }
Get-ChildItem -LiteralPath $package -Force | Copy-Item -Destination $release -Recurse -Force -ErrorAction Stop
git -C $release -c core.autocrlf=false add --force --all -- .
if ($LASTEXITCODE -ne 0) { throw 'Staging failed' }
git -C $release diff --cached --name-status $base
git -C $release diff --cached --exit-code $base -- CNAME .nojekyll assets/feed.xml .github/workflows/sync-feed.yml
if ($LASTEXITCODE -ne 0) { throw 'Hosting or feed changes detected' }
if ((git -C $release ls-files).Count -ne 2039) { throw 'Unexpected package size' }
```

Review the staged list before these production commands. Only the public package may be staged. Do not merge the development branch. If the scheduled feed updated main, stop and compare, then rebuild against the newly reviewed production tip. Never force-push.

```powershell
git -C $release commit -m "Publish reviewed photography, client artwork and site updates"
if ($LASTEXITCODE -ne 0) { throw 'Commit failed' }
git -C $release push origin HEAD:refs/heads/main
if ($LASTEXITCODE -ne 0) { throw 'Push stopped' }
git -C $release rev-parse HEAD
git ls-remote --heads origin refs/heads/main
```

Match the SHAs and wait for the [Pages deployment](https://github.com/AmexClawBack/KingsMobileWelding/actions) to succeed. Check HTTPS, the homepage, About, an AI caption, the new bridge article photograph, both forms without submitting, the PDF, videos, feeds, robots.txt and 184 sitemap entries. Preserve the 404 response for unknown pages. A new production commit does not by itself activate HTTP redirects.

## 3. Compile and simulate the Worker offline

From the reviewed source checkout after the fresh build, run the following. No Cloudflare sign-in is needed for this step.

```powershell
npm.cmd install --prefix .work/redirect-tool --no-save --no-audit --no-fund wrangler@4.177.0 miniflare@5.20261217.1
$wrangler = '.\.work\redirect-tool\node_modules\.bin\wrangler.cmd'
& $wrangler deploy --config wrangler.redirects.jsonc --dry-run --outdir .work/worker-dry-run
if ($LASTEXITCODE -ne 0) { throw 'Worker compile failed' }
node tests/worker-release.mjs
```

The bundled script uses `scripts/edge.mjs`, `scripts/routing.mjs` and the build's `reports/manifest.json`. Matched GET and HEAD requests return 301 directly to the destination. Other requests pass through to the existing origin. Ordinary queries are preserved. Article lookups consume the route selector `slug` while retaining other query parameters. Browsers retain the incoming fragment when the redirect destination has none. The script also sends a 400 for malformed path escapes.

## 4. Activate permanent redirects only with Cloudflare authorization

1. In the Cloudflare account for `kingsmobilewelding.com`, confirm the zone is active and the existing `www` record is already proxied. If it is DNS-only, stop and request a separate infrastructure decision. Do not change nameservers or add a DNS record.
2. Review the zone's Workers Routes, redirect rules and the Workers & Pages application list. Check for a current owner of `www.kingsmobilewelding.com/*` or more specific overlapping routes. Preserve their configuration and prior version. If another Worker is in use, reconcile that logic before binding any route. Confirm sufficient request quota for all traffic on the hostname.
3. Use an account authorized to deploy Worker scripts and manage the zone's Worker routes. Check the account shown by `whoami`. The deployment command below activates the configured route and requires separate approval.

```powershell
& $wrangler login
& $wrangler whoami
& $wrangler deploy --config wrangler.redirects.jsonc
```

4. Under **Workers & Pages → kmw-legacy-redirects → Settings → Domains & Routes**, verify a **Route** for `www.kingsmobilewelding.com/*` on zone `kingsmobilewelding.com`. The config already declares this route. Avoid a second binding or a Custom Domain. Both workers.dev and preview URLs are disabled. This configuration covers the www hostname only.
5. In the reviewed source checkout, run `node tests/live-redirects.mjs`. Expect 1,352 direct permanent redirects, all destinations 200, zero 404 aliases. Review `reports/final/live-redirects.csv`. Use a fresh browser to confirm `/industries/Marine-Construction/?ref=test#main` lands on `/industries/marine-construction/?ref=test#main`, and `/docs.html?ref=test#documents` lands on `/procurement/?ref=test#documents`. Check a canonical URL, static asset, deliberate missing path and form display. Do not submit real inquiries.

## Rollback

If the redirect rollout fails, restore the previous Worker version or remove only the new route and restore its previous binding. Recheck static Pages fallback behavior. Cached 301s may persist in browsers. For a Pages rollback, use a new clean main checkout, review later feed updates, revert only the reviewed release commit with `git revert <release-sha>`, inspect its diff and push normally to main after rollback approval. Verify Pages and the live domain. Avoid restoring historical trees containing retired private documents.

See Cloudflare's [route prerequisites and dashboard steps](https://developers.cloudflare.com/workers/configuration/routing/routes/) and [Wrangler deployment options](https://developers.cloudflare.com/workers/wrangler/commands/workers/).
