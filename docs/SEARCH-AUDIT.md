# Potter Overseas | Pre-launch search audit
17 December 2026 • English-language wholesale and export catalogue • Local production build

## Decision

The site passed the local crawl. Hold public launch until the production domain, delivery of sales enquiries and supplier details are verified. The largest evidence gap is search demand. The Google account available during the review could access neither the domain property nor the HTTPS URL-prefix property. No real question, position, CTR, impression count, backlink count or AI citation rate is attributed to this site in this report.

### Priorities

| Priority | Owner | Check | Evidence of completion |
| --- | --- | --- | --- |
| Before launch | Sales | Review [flagged records](../data/checks.json) against supplier sheets. Reconfirm the 500 ml lidded format, 32 oz bowl capacity, cup pack counts, carton weights and divided box illustrations. Some disputed measurements were already withheld. | Signed-off data, exact drawings or samples. Update the live catalogue, category answers and downloadable brochure together. |
| Before launch | Operations | Set SITE_URL to https://potteroverseas.com, production database, approved MAIL_FROM and server-only RESEND_API_KEY. | One authorised end-to-end quote arrives at contact@potteroverseas.com with a matching database reference and valid reply address. Local tests used a disposable database and mocked mail. |
| Before launch | Hosting | Check the domain certificate, HTTP and www redirects, final host, crawl permissions and the response for a missing path. Keep query parameters such as cup style on redirects. | One permanent redirect to the preferred HTTPS URL, working 200 and genuine 404 responses, matching absolute canonicals and sitemap. These checks require the public host. |
| First day | Search owner | Verify the domain in Search Console, submit /sitemap.xml, inspect home, clamshells, one divided SKU, a cup style, a guide and /quote. | Google can fetch text, images and canonicals on the correct origin. Check chosen canonicals again after crawling. |
| First week | Marketing | Verify consent and production analytics. Configure GA_ID or GTM_ID only if using that provider. | Check product_view, add_to_enquiry, catalogue_download, enquiry_submission and sample_request once per action. Use a test visit with consent and one without. Reconcile confirmed leads with the sales inbox. |
| Monthly | Search and sales | Review joint query and URL data, leads and loss reasons. | One change log per landing page and a comparison after recrawl. Use qualified enquiries per organic landing session alongside CTR. |

## What changed in code

| Local crawl of the published seed catalogue | Before | Final |
| --- | ---: | ---: |
| Pages in XML sitemap | 116 | 116 |
| Unique titles / unique descriptions | 116 / 116 | 116 / 116 |
| Pages skipping a heading level | 99 | 0 |
| Product pages with a question heading | 0 | 84 |
| Pages with a question heading, including on-page FAQ | 2 | 113 |
| Titles longer than 65 characters | 21 | 0 |
| Descriptions longer than 165 characters | 3 | 0 |
| Orphan pages / longest path from home | 0 / 2 | 0 / 2 |

The length counts are editorial checks. Search engines can choose other snippets. All 116 indexable pages had exactly one main heading, their own canonical and a linked page entity in server-rendered HTML. The second crawl checked 203 internal link targets and 53 assets including preview images. The shortest link path includes directory links. A product can still have very few contextual referrals. The least-linked items had three inbound pages, including the 2 oz and 4 oz ice cream cups. Add a contextual ice cream cup link from the buying guide if actual buyer queries support it.

* The homepage names the product families and Ahmedabad supply base. Collection headings describe the material or format. Product titles distinguish sizes, board grades, compartment counts and finishes. Staff-entered SEO overrides still take precedence.
* Published cup styles have self-canonical links. Free-text search results and the catalogue request variant use noindex and link back to the primary page. The empty and populated query cases passed tests. Internal search recognises 8x8 3cp.
* The root sitemap and crawler instructions matched the runtime output after origin substitution. The grouped AI crawler rules and wildcard allow public content and restrict administration and API routes except public file delivery. The 84 product URLs also appear in /llms.txt. HTML product pages carry the specifications, so readers do not need access to a PDF API.
* The page graph links the business, website, breadcrumbs and visible product, collection or article. The organisation uses the supplied Ahmedabad location, email and Indian telephone numbers. Add sameAs links only to verified profiles. FAQ markup is confined to the FAQ page. An ItemPage describes each actual product. This is a quote-only catalogue. Google’s [product snippet requirements](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) call for offer, review or rating information for that feature. Leave those absent until genuine data exists. A rich result is not assured.
* The mobile site skips the desktop hero animation library. Page headings use native CSS motion and respect reduced motion. The public catalogue imports lightweight helpers separately from the server validation schema. The first three related items now favour the same dimensions, capacity or compartment count where possible.

## Keyword research and landing pages

[Open the searchable page and keyword map](../output/Keyword-map.html). Each row pairs the proposed search intent with the exact title, description, H1, first question, link depth and number of inbound pages. These phrases are editorial hypotheses. Utility pages retain navigational labels. No volume or difficulty figures were available.

| Priority and intent | Preferred page | Buyer language and reason |
| --- | --- | --- |
| 1 · Exact divided box | /products/clamshell-8x8-3cp | 8x8 3 compartment bagasse clamshell, 8x8 3 CP. Show the divided image, 20.3 × 20.3 × 7.6 cm and 16 packs of 125. [Pappco](https://www.pappcoindia.com/collections/clamshell-box/products/8-inch-3-compartment-bagasse-clamshell) and [Vasudha](https://www.vasudhaecoexport.co.in/8x8-inch-3-compartment-bagasse-clamshell-box.htm) illustrate how buyers encounter this combination of size and format. |
| 1 · Compare hinged boxes | /category/clamshells | Bagasse clamshell boxes wholesale. Compare plain and divided bases across 8 × 8 and 9 × 9. Keep the precise pack query on the SKU. |
| 1 · Cup sourcing | /category/paper-cups and its three style URLs | Wholesale paper cups, single wall, double wall, ripple wall. Use the parent to choose construction, then compare ml, oz, GSM and top diameter on the exact item. See [Aarjavam](https://aarjavam.co/products/paper-cups-lids) for sector terminology. |
| 2 · Institutional meals | /category/meal-trays and /category/plates | 5 CP bagasse meal tray, divided plate, school meal tray. Keep plates and trays separate even where other catalogues use both words. See [Eco Planet](https://ecoplanetglobal.com/products/5-cp-plate) and [Gold Leaf](https://goldleafindia.in/products-details/compartment-plate/rectangular-meal-tray-5-cp). |
| 2 · Containers and lids | /category/food-containers and /category/pet-dome-lids | Distinguish base, lidded set and separate PET cover. Do not promise interchangeability without a fit check. |
| 2 · Purchasing and export | /global-trade, /resources/plan-a-shipment, /quote | Use trade pages for supply capability, the guide for preparing an itemised enquiry, and the form for requesting prices. |
| 3 · Materials and evaluation | /resources/fibre-to-tableware, /sustainability, /resources/sample-checklist | Explain how bagasse is made, local disposal considerations and a realistic filled-sample test separately. Avoid blanket claims about coatings and compostability. |

## Answer engines and generative search

A buyer can read the answer directly below each question in the server response. The divided clamshell page names the item, total pieces and pack breakdown in two sentences, before related products. These answers use catalogue facts and editorial questions. Questions copied from Search Console remain pending. If an actual query already has a useful answer, adapt the relevant heading once and avoid adding a second equivalent question.

The machine-readable catalogue is supplemental. [Google’s guidance for AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) informs the focus on useful, accessible text, consistent entity details and crawlable links. To measure visibility, record the date, engine, market, cited URL and factual errors for a fixed set of prompts about the 8 × 8 divided box, paper cup construction and carton conversions. Repeat monthly and keep referral enquiries separate from visibility checks.

## Off-page review

The sampled brand and domain searches did not establish an attributable independent citation profile. This is an incomplete public sample. Verify referring domains in the Search Console Links report once access is available.

1. Confirm the spelling of the business name, Ahmedabad location, phone numbers and website across existing business and trade profiles. Resolve inconsistent details at the source. Do not publish a street address that has not been approved.
2. Ask verified suppliers or trade associations for an accurate listing only where a real relationship exists. Link a relevant collection or the company page. Keep a log of source URL, destination, date and referral enquiries. No outreach or submissions were made.
3. Publish an original, approved carton measurement sheet or filled-sample test with photographs, test date and limitations. Offer the relevant guide to foodservice distributors who already use it. Track earned links and quote quality. Avoid purchased links and duplicate location pages.

## Search Console follow-up

The requested 16-month interval ends 17 December 2026 and begins 17 August 2025, subject to data availability. The account needs access to sc-domain:potteroverseas.com or https://potteroverseas.com/. No new property was created. A new site may have little or no historical data.

1. In Performance → Search results choose Web, last 16 months, then Query → Custom (regex). For eight or more words use `^(\S+\s+){7,}\S+$`. For more than four words use `^(\S+\s+){4,}\S+$`. These correct the stray spaces in the supplied pattern. Analyse the extra five-to-seven-word rows separately.
2. Sort by impressions. Use a row per query and ranking page for the entire interval. For an individual query apply the query filter and examine Pages. Separate totals from the Queries and Pages tabs cannot identify the correct pairs. [Google’s Search Analytics API](https://developers.google.com/webmaster-tools/v1/searchanalytics/query) supports query and page dimensions together and may omit low-volume data.
3. Select at least 1,000 impressions, clicks divided by impressions strictly below 1%, and average position 8 through 15 inclusive. Validate that the page still ranks in the latest 28 days. Check country, device, intent and competing pages before editing. Inspect the review list for non-English questions, ambiguous phrases, historical redirects and missing pages.
4. Keep a relevant question word for word as a heading on the ranking page. Verify that it is safe and makes sense for buyers, then answer in the next two sentences with supported facts. Merge overlapping questions. Record the date, old title, new heading and page. Compare the next 28 days with the preceding 28 and the same period a year earlier when available, allowing for impressions and seasonality.

Run `python scripts/search-opportunities.py --csv tmp/query-page.csv` with UTF-8 Query, Page, Clicks, Impressions and Position columns. The alternative `python scripts/search-opportunities.py --site sc-domain:potteroverseas.com --end 2026-12-17` reads a short-lived read-only GSC_ACCESS_TOKEN from a private shell. Keep this credential out of frontend code and source control. The output in tmp/opportunities.json is sorted by impressions within each list. Only the selection logic was tested on synthetic boundary cases. No live API result was available.

## Performance and reproducibility

[Google Lighthouse](https://github.com/GoogleChrome/lighthouse) 13.8 mobile lab tests in local Chrome. Each final score is one run on the final build. Earlier retests varied, including 90 on home and 86 on the clamshell category. These figures cannot establish real-user Core Web Vitals or ranking changes.

| Page | Performance before | Final | Final LCP | Final blocking time | Transfer |
| --- | ---: | ---: | ---: | ---: | ---: |
| Home | 72 | 83 | 2.1 s | 640 ms | 571 KiB |
| Clamshell category | 58 | 92 | 1.2 s | 340 ms | 334 KiB |
| 8 × 8 divided clamshell | 74 | 91 | 1.4 s | 380 ms | 282 KiB |
| All products | — | 80 | 1.2 s | 850 ms | 343 KiB |
| Fibre guide | — | 95 | 2.0 s | 220 ms | 302 KiB |
| Bulk quote | — | 89 | 1.1 s | 450 ms | 246 KiB |

All six returned 100 for SEO, accessibility and best practices, with zero measured layout shift. The directory still has the highest blocking time. Profile hydration of the shared catalogue and card controls next. Retain server-rendered links to all items. After launch monitor field LCP, INP and CLS for mobile category and product templates. Automated SEO checks do not measure buyer demand, links, conversions or AI visibility.

The production build, disposable quote and PDF suite, filter, comparison, variant and combined sample journey passed. Automated axe WCAG A/AA checks at 360 CSS pixels found no violations or page overflow on home, clamshells, the 8 × 8 divided product, double wall cups, all products, FAQ, shipment guide and quote. Manual assistive technology coverage remains a separate check.

After building, start a disposable local production server using SITE_URL=http://127.0.0.1:3015 and PG_LOCAL=memory:// with no external database or mail credentials. Run `node scripts/discovery.cjs`, `node scripts/audit.cjs`, then `node scripts/keyword-map.cjs`. Run `node scripts/journey.cjs` only on that disposable server because it submits test data. Run the crawl again after catalogue imports, SEO overrides or publication changes. Review category size and material answers with each change in stock.

Open-source review methods included [Addy Osmani’s SEO checklist](https://github.com/addyosmani/web-quality-skills/blob/main/skills/seo/SKILL.md), [Corey Haines’s SEO audit](https://github.com/coreyhaines31/marketingskills/tree/main/skills/seo-audit) and [AI search checklist](https://github.com/coreyhaines31/marketingskills/tree/main/skills/ai-seo). The crawl results and scores above were measured on this project.
