const { chromium } = require("playwright-core"),
  { AxeBuilder } = require("@axe-core/playwright");
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
async function main() {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctx.addInitScript(() => {
      window.metrics = { lcp: 0, cls: 0 };
      new PerformanceObserver((list) => {
        for (const x of list.getEntries()) window.metrics.lcp = x.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const x of list.getEntries())
          if (!x.hadRecentInput) window.metrics.cls += x.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    const page = await ctx.newPage();
    page.on("pageerror", (e) =>
      console.log("Browser error", e.message.slice(0, 400)),
    );
    page.on("console", (m) => {
      if (m.type() === "error") console.log(m.text().slice(0, 240));
    });
    await page.goto(base, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.getByRole("button", { name: "Decline" }).click();
    await page.waitForTimeout(1200);
    console.log("Homepage metrics", await page.evaluate(() => window.metrics));
    console.log(
      await page.title(),
      await page
        .locator("body")
        .innerText()
        .then((t) => t.slice(0, 250)),
    );
    for (let [width, height] of [
      [1440, 900],
      [390, 844],
      [1280, 720],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(600);
      await page.screenshot({ path: "tmp/" + width + ".jpg", quality: 86 });
      console.log(width, await page.evaluate(() => document.body.scrollWidth));
    }
    if (!process.argv.includes("--all")) return;
    await page.getByLabel("Next slide").click();
    await page.waitForTimeout(2700);
    await page.screenshot({ path: "tmp/takeaway.jpg" });
    await page.getByLabel("Next slide").click();
    await page.waitForTimeout(1800);
    await page.screenshot({ path: "tmp/coffee.jpg" });
    for (const path of [
      "/",
      "/products",
      "/products/10-round-plate",
      "/quote",
      "/admin",
    ]) {
      await page.goto(base + path);
      await page.waitForTimeout(700);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();
      console.log(
        path,
        "violations",
        JSON.stringify(
          results.violations.map((v) => [
            v.id,
            v.nodes[0].target,
            v.nodes.length,
          ]),
        ),
      );
      console.log(
        await page.evaluate(() => ({
          ...window.metrics,
          load: performance.getEntriesByType("navigation")[0].duration,
        })),
      );
      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(350);
      console.log(
        "mobile",
        await page.evaluate(() => document.body.scrollWidth),
      );
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    await page.goto(base + "/products");
    await page.getByLabel("Product search").fill("10-inch round");
    await page
      .getByRole("button", { name: /Add to enquiry/ })
      .first()
      .click();
    await page.getByLabel("1 enquiry items").click();
    await page.locator(".orderItem").first().waitFor();
    console.log("Basket OK");
  } finally {
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
