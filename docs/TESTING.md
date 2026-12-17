# Verification report

## December 17, 2026

Tested the updated 84-product catalogue with Node 24, Next.js 16.5.2, embedded PostgreSQL and headless Chrome on Windows. The webpack build and TypeScript checks passed. In-memory tests covered every compartment mapping, server-side validation, honeypots, enquiry transactions and PDF generation. The production smoke test passed 117 routes and a missing-page request. It verified that sales accounts cannot see analytics, opt-out blocks visit reports and browser errors can still be recorded.

The local production crawl checked 116 sitemap URLs, 116 distinct titles and descriptions, 203 internal links and 52 assets. The Chrome flow exercised filters, comparison, quick view, samples and withdrawal of analytics permission. Automated axe WCAG A and AA checks found no violations across 15 representative mobile views including the 404 page. Width checks included 320, 375, 390, 768, 1024 and 1280 pixels. These results cover the local test environment. Production certificates, external analytics, email delivery and real devices remain unverified.

## Previous build



Local checks on Windows using Node 22.23, Next.js 16.5.2, embedded PostgreSQL and headless Chrome. The production build used webpack and the Next.js WebAssembly compiler fallback.

| Check | Observed result |
| --- | --- |
| npm run check, npm run build | Type checking and production compilation passed |
| npm test | 86 records, 10 categories, local images, references, search, invalid submissions, rollback, quotation and sample rows, email queue, newsletter, publication changes and PDF parsing passed |
| npm run smoke | 119 successful GET requests including every product detail, category, article, staff page, both sitemaps, robots and catalogue. Custom 404 passed |
| Staff tests | Anonymous denial, sales-role restrictions, session invalidation, enquiry updates, administrator product edit and image upload/retrieval passed |
| Browser tests | Product filters, comparison, grid and list, quick view, selected finish, adding two items, quantity change and combined sample submission passed using a disposable database |
| Layout | Captured 1440 × 900, 1280 × 720 and 390 × 844. No horizontal overflow in tested phone views. Inspected WebGL dishes, globe, scroll stories, gallery and product viewer |
| Accessibility | axe WCAG 2 A and AA plus 2.1 AA rules reported zero violations on home, catalogue, a plate, quote and staff login in desktop Chrome |
| Downloads | 17-page catalogue rendered for visual inspection. Two product sheets parsed and a plate sheet was visually checked |
| Dependencies | npm audit --omit=dev reported zero known vulnerabilities during testing |

## Performance

An initial production run with a new local database measured 7,056 ms largest contentful paint and 0.0061 cumulative layout shift on the homepage. This includes initialising the embedded database and importing the entire catalogue. The cold measurement missed the target. With the same database and warm browser cache, measured LCP was 212 ms on home, 240 ms on products, 136 ms on the plate detail and 104 ms on the quote form. CLS was zero in those warm loads. These were unthrottled localhost measurements on a single machine. They cannot predict customer results. Seed the hosted database before launch and retest with a mobile network profile and real traffic.

Lighthouse, INP, physical iOS and Android devices, assistive technology walkthroughs, penetration tests, external PostgreSQL, live DNS, analytics destinations and email inbox delivery were not verified. Browser checks and role tests do not certify accessibility or security. Verify the chosen hosting setup, certificate uploads, approved models, offsite backups and email delivery before accepting live enquiries.

## Repeatable checks

Run npm test, npm run check, npm run build and npm run smoke in that order. The smoke test launches a temporary loopback server on 3023 using a unique .local/test-* directory with mail disabled. It stops that server on exit. Remove disposable data when no longer required. The browser scripts use a local Chrome installation and write captures under tmp. Run node scripts/browser.cjs --all with TEST_URL set to the local preview. scripts/journey.cjs submits a test enquiry and must only run against a disposable local instance on port 3015 with outbound mail disabled.

## Final production pass

With the 86 records imported before startup, the first homepage view in a fresh 1440 × 900 Chrome context measured 1,584 ms LCP and 0.0063 CLS. Repeat loads measured 280 ms on home, 372 ms on products, 212 ms on product detail, 172 ms on the quote form and 152 ms on admin sign-in. All five repeat views had zero measured layout shift and no automated accessibility violations. The final production smoke test again passed all 119 endpoints and the 404 check.
