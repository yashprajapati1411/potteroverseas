// Local production snapshots. Run against a site built with SITE_URL matching TEST_URL.
const fs = require("node:fs"),
  assert = require("node:assert/strict");
const base = new URL(process.env.TEST_URL || "http://127.0.0.1:3015").origin;
const baseline = process.argv.includes("--baseline");
const text = (s) =>
  (s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
async function load(path) {
  const result = await fetch(base + path, {
    redirect: "manual",
    headers: { "user-agent": "Googlebot" },
  });
  assert.equal(result.status, 200, path);
  return result.text();
}
async function main() {
  const sitemap = await load("/sitemap.xml");
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => {
    const u = new URL(loc.replaceAll("&amp;", "&"));
    assert.equal(u.origin, base);
    return u.pathname + u.search;
  });
  const rows = [];
  for (const path of paths) {
    const html = await load(path);
    const meta = (k) =>
      text(
        html.match(
          new RegExp('<meta (?:name|property)="' + k + '" content="([^"]+)"'),
        )?.[1],
      );
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    const main = body.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
    const headings = [
      ...main.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g),
    ].map((m) => [Number(m[1]), text(m[2])]);
    const links = [
      ...new Set(
        [...body.matchAll(/<a\b[^>]*?\shref="(\/[^"]*)"/g)].map((m) =>
          text(m[1]),
        ),
      ),
    ];
    const graph =
      JSON.parse(
        html.match(
          /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
        )?.[1] || "{}",
      )["@graph"] || [];
    const types = graph.map((n) => n["@type"]);
    const title = text(html.match(/<title>(.*?)<\/title>/)?.[1]),
      description = meta("description");
    const h1 = headings.find(([l]) => l === 1)?.[1];
    const questions = headings
      .filter(([, t]) => t.endsWith("?"))
      .map(([, t]) => t);
    const canonical = body.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    const row = {
      path,
      title,
      description,
      h1,
      questions,
      links,
      types,
      mainWords: text(main).split(/\s+/).length,
      skips: headings.some(([n], i) => i > 0 && n > headings[i - 1][0] + 1),
    };
    rows.push(row);
    if (!baseline) {
      assert.ok(
        title && description && h1 && !meta("robots").includes("noindex"),
        path,
      );
      assert.equal(new URL(canonical).href, base + path, path);
      assert.ok(
        types.includes("Organization") &&
          graph.some((n) => n["@id"] === base + path + "#page"),
        path,
      );
      assert.equal(headings.filter(([n]) => n === 1).length, 1, path);
      assert.ok(!row.skips, "Skipped heading level " + path);
      if (path.startsWith("/products/")) {
        const p = graph.find((n) => n["@type"] === "Product");
        assert.equal(p.url, base + path);
        assert.ok(
          p.image.includes(meta("og:image")) &&
            text(main).includes(p.name) &&
            questions.length,
          path,
        );
      }
      if (types.includes("FAQPage"))
        for (const q of graph.find((n) => n["@type"] === "FAQPage")
          .mainEntity) {
          assert.ok(
            text(main).includes(q.name) &&
              text(main).includes(q.acceptedAnswer.text),
            path,
          );
        }
    }
  }
  const depth = new Map([["/", 0]]);
  for (const [path, d] of depth)
    for (const link of rows.find((row) => row.path === path)?.links || []) {
      if (paths.includes(link) && !depth.has(link)) depth.set(link, d + 1);
    }
  for (const row of rows) {
    row.depth = depth.get(row.path);
    row.inbound = rows.filter(
      (o) => o !== row && o.links.includes(row.path),
    ).length;
  }
  const metrics = {
    pages: rows.length,
    uniqueTitles: new Set(rows.map((r) => r.title)).size,
    uniqueDescriptions: new Set(rows.map((r) => r.description)).size,
    skippedHeadingLevels: rows.filter((r) => r.skips).length,
    questionPages: rows.filter((r) => r.questions.length).length,
    questionProductPages: rows.filter(
      (r) => r.questions.length && r.path.startsWith("/products/"),
    ).length,
    linkedFromHome: depth.size,
    maxDepth: Math.max(...depth.values()),
    orphanPages: rows.filter((r) => !r.inbound).length,
    titlesOver65: rows.filter((r) => r.title.length > 65).length,
    descriptionsOver165: rows.filter((r) => r.description.length > 165).length,
  };
  console.log(metrics);
  fs.mkdirSync("tmp", { recursive: true });
  fs.writeFileSync(
    "tmp/discovery-" + (baseline ? "before" : "after") + ".json",
    JSON.stringify({ metrics, rows }, null, 2),
  );
  if (!baseline) {
    assert.equal(depth.size, rows.length);
    for (const path of [
      "/products?q=cups",
      "/products?q=",
      "/contact?request=catalogue",
    ]) {
      const html = await load(path);
      assert.match(html, /<meta name="robots" content="noindex, follow/);
      assert.doesNotMatch(html, /"@type":"ItemList"/);
    }
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
