// Run against a local production build with SITE_URL matching TEST_URL.
const assert = require("node:assert/strict");
const base = new URL(process.env.TEST_URL || "http://127.0.0.1:3015").origin;
async function get(path) {
  const res = await fetch(new URL(path, base), { redirect: "manual" });
  assert.equal(res.status, 200, path);
  return res;
}
async function main() {
  const robots = await (await get("/robots.txt")).text();
  assert.ok(robots.includes("Sitemap: " + base + "/sitemap.xml"));
  for (const name of [
    "*",
    "GPTBot",
    "ClaudeBot",
    "PerplexityBot",
    "Google-Extended",
  ])
    assert.ok(robots.includes("User-Agent: " + name));
  const sitemap = await (await get("/sitemap.xml")).text();
  const pages = new Set(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
      m[1].replaceAll("&amp;", "&"),
    ),
  );
  assert.ok(pages.has(base + "/products"));
  const titles = new Set(),
    descriptions = new Set(),
    assets = new Set(),
    links = new Set();
  for (const url of pages) {
    assert.equal(new URL(url).origin, base);
    assert.doesNotMatch(url, /\/(admin|api)\b/);
    const html = await (await get(url)).text();
    assert.doesNotMatch(
      html,
      /RESEND_API_KEY|DATABASE_URL|STAFF_PASSWORD|goeco\.co\.in/,
    );
    const title = html.match(/<title>(.+?)<\/title>/)?.[1];
    const description = html.match(
      /<meta name="description" content="([^"]+)"/,
    )?.[1];
    assert.ok(title && description, url);
    assert.ok(
      !titles.has(title) && !descriptions.has(description),
      "Duplicate title or description " + url,
    );
    titles.add(title);
    descriptions.add(description);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, url);
    assert.equal(
      new URL(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]).href,
      url,
      url,
    );
    for (const key of ['property="og:image"', 'name="twitter:image"']) {
      const image = html.split("<meta " + key + ' content="')[1]?.split('"')[0];
      assert.ok(image?.startsWith(base + "/"), url);
      assets.add(image);
    }
    for (const m of html.matchAll(
      /<(a|img|source|link) [^>]*?(?:href|src|srcSet)="([^"]+)"/gi,
    )) {
      if (!m[2].startsWith("/") || m[2].startsWith("/_next/")) continue;
      const dest = new URL(m[2].replaceAll("&amp;", "&"), base);
      assert.equal(dest.origin, base);
      (m[1] === "a" ? links : assets).add(dest.href);
    }
    for (const m of html.matchAll(
      /<script type="application\/ld\+json">(.+?)<\/script>/gs,
    ))
      JSON.parse(m[1]);
  }
  for (const url of new Set([...assets, ...links])) {
    if (!pages.has(url)) await (await get(url)).arrayBuffer();
  }
  const missing = await fetch(base + "/does-not-exist");
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /<title>Page not found/);
  console.log(
    pages.size,
    "pages",
    titles.size,
    "titles",
    descriptions.size,
    "descriptions",
    links.size,
    "internal links",
    assets.size,
    "assets passed",
  );
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
