# Potter Overseas | Export search audit and implementation plan

## Diagnosis before edits

Both live homepage requests (www and apex) returned the same apex canonical, product-led title and H1. The sitemap listed apex URLs and robots.txt linked it. The code already publishes individual products, crawlable categories, buyer answers, breadcrumbs, product properties and an organisation. This is not evidence of an indexing block. Neither a public crawl nor the supplied Brave screenshot establishes Google rankings, backlinks or the single cause of a ranking gap.

- [Canepulp](https://canepulp.com/) states product, export role and India in its main heading and links to B2B buying options. [Ecodelicious](https://ecodeliciouspulp.com/) ties disposable tableware to material information and product families. [Goldleaf](https://goldleafindia.in/export) gives export searches a dedicated destination and explicit title.
- Potter identifies itself as a merchant exporter on About, but the homepage and high-intent collections mostly name products. The trade page begins with a map. Buyers have to open separate records to check packing or cup fit. Product specifications come from stored rows, so editing seed data alone will miss existing installations.
- Use specific buying evidence rather than copying manufacturing claims, adding spelling errors or claiming a “best” ranking. Follow [Google guidance](https://developers.google.com/search/docs/appearance/ai-features) on indexable, useful text and consistent markup.

## Plan, in order

1. Reconcile exact product formats against the two PDFs. Preserve URLs, pricing, unrelated attributes and local edits. Cover fresh and existing databases.
2. Target bagasse tableware exporter from India on home, Ahmedabad and Gujarat sourcing on About and Global Trade, disposable tableware supplier on Products, and cup, plate, tray and hinged box queries on their respective collections. Link trade to relevant ranges and answer buyer sizing and packing questions using live data.
3. Verify product facts, unique titles, canonicals, links, rendered HTML, structured data, sitemap and application behaviour on an isolated production build.
4. After release, inspect home, trade, cups and clamshells in Google Search Console. Submit the apex sitemap once. Compare 28-day periods by country, landing page and non-brand query family, including clicks, impressions, CTR, average position and qualified enquiries. Check excluded URLs and Google-selected canonical before adjusting copy. Prioritise high-impression questions at positions 8–15 with CTR below 1%. Review real queries before adding more pages.
5. Verify consistent business contact details on genuine trade association and distributor listings. Seek links to the relevant product family from actual partners. Publish authorised sample results and destination-specific documents when available. No purchased links or unsupported certification claims.

## Implementation and verification

The homepage now identifies the export role. The trade page includes an importer introduction and links to four product groups and samples. Collection pages display HTML comparisons using the same records as the product pages and their JSON-LD. Search filters stay out of the index. Existing product IDs are stable, including historical GSM strings in URLs, to preserve inbound links. The two 7 oz single wall listings share a new board specification, with the white variant distinguished in its title.

### Catalogue decisions

- Goldleaf price sheet, page 1. Matched seven plates, two meal trays, six hinged boxes and one bowl. Only weight per piece and pieces per carton changed. The 6 × 6 burger box is the plain 6 × 6 clamshell. The 9 × 6 entry is the plain box, excluding other depths and compartment variants. The 5-section school tray is separate. No prices imported.
- Econest pages 5–7. Used the cup top diameter, base diameter and height in millimetres, not shipping carton measurements. Matched five single wall, four double wall and five ripple listings. Two-layer GSM is inner plus outer. The 8 oz single wall uses the shared 8/9 oz line. The original 111 mm tall 10 oz ripple was matched to Long (112 mm), while the 95 mm double wall was matched to standard (96 mm). Confirm these two variants with sales.
- Left the 360 ml bowl unchanged because Goldleaf specifies 350 ml. No equivalent for the 5 oz double wall or the 50 and 110 ml dessert cups. No sizes were introduced.
- Before quoting, confirm inner packing for plain and divided 8 × 8 and 9 × 9 boxes. Existing 125 pieces per pack does not divide into 200 per carton. Goldleaf indicates 25 × 8. The pack field was outside the requested change. The pack answer requests confirmation when the numbers do not divide evenly.
- Existing databases use a read-time mapping of previous default values. Staff overrides are retained. No bulk database replacement or reseed required. Check any custom SEO overrides, uploaded PDFs and changed product values after release.

### Local results

Production build, TypeScript, catalogue regression, application tests and smoke tests passed using isolated data. Crawl passed for 116 sitemap entries with 116 unique titles and descriptions, 203 internal links, 53 assets and zero orphan pages. All pages were reachable in two links or fewer. 113 pages included questions, including all 84 product pages. These checks do not measure live indexing, Core Web Vitals, conversions or ranking. No production changes were published.
