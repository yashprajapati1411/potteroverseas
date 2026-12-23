import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";

const base = "http://127.0.0.1:3457";
async function main() {
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3457",
    ],
    {
      windowsHide: true,
      stdio: "inherit",
      env: {
        ...process.env,
        GA_ID: "",
        NEXT_PUBLIC_GA_MEASUREMENT_ID: "",
        VERCEL_ENV: "production",
        GTM_ID: "GTM-EXAMPLE",
        DATABASE_URL: "",
        VERCEL: "",
        PG_LOCAL: ".local/ga-" + Date.now(),
        SITE_URL: base,
        RESEND_API_KEY: "",
      },
    },
  );
  let browser;
  try {
    browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || "msedge",
      headless: true,
    });
    for (let i = 0; i < 60; i++) {
      if (
        await fetch(base + "/favicon.png")
          .then((r) => r.ok)
          .catch(() => false)
      )
        break;
      await wait(400);
    }
    const p = await browser.newPage({ serviceWorkers: "block" });
    const tags: string[] = [];
    let success = false;
    await p.route("**/*", (route) => {
      const u = new URL(route.request().url());
      if (u.hostname === "www.googletagmanager.com") {
        tags.push(u.href);
        return route.fulfill({
          contentType: "application/javascript",
          body: "/* test */",
        });
      }
      if (u.origin !== base) return route.abort();
      if (u.pathname === "/api/enquiry")
        return route.fulfill({
          status: success ? 200 : 400,
          json: success ? { ref: "PO-TEST" } : { error: "test rejected" },
        });
      if (u.pathname === "/api/metrics")
        return route.fulfill({ json: { ok: true } });
      return route.continue();
    });
    const events = () =>
      p.evaluate(() =>
        Array.from(window.dataLayer || [], (x) =>
          Array.from(x as ArrayLike<unknown>),
        )
          .filter((a) => a[0] === "event")
          .map((a) => a[1]),
      );
    const count = async (name: string, n: number) =>
      assert.equal((await events()).filter((x) => x === name).length, n, name);
    await p.goto(base + "/contact?test=secret");
    await p.getByText("Allow analytics", { exact: true }).waitFor();
    assert.equal(tags.length, 0);
    await p.getByText("Allow analytics", { exact: true }).click();
    await p.waitForFunction(() => typeof window.gtag === "function");
    await wait(500);
    assert.deepEqual(tags, [
      "https://www.googletagmanager.com/gtag/js?id=G-5ZEKNBYPQC",
    ]);
    await count("page_view", 1);
    assert(
      await p.evaluate(
        () =>
          JSON.stringify(window.dataLayer).includes('"send_page_view":false') &&
          !JSON.stringify(window.dataLayer).includes("secret"),
      ),
    );
    const click = async (selector: string) =>
      p
        .locator(selector)
        .first()
        .evaluate((a) => {
          a.addEventListener("click", (e) => e.preventDefault(), {
            once: true,
          });
          (a as HTMLElement).click();
        });
    await click('a[href^="mailto:"]');
    await count("email_click", 1);
    await click('a[href^="https://wa.me/"]');
    await count("whatsapp_click", 1);
    async function submit(ok: boolean) {
      success = ok;
      await Promise.all([
        p.waitForResponse((r) => r.url().endsWith("/api/enquiry")),
        p
          .locator("form.enquiry")
          .evaluate((f) =>
            f.dispatchEvent(
              new Event("submit", { cancelable: true, bubbles: true }),
            ),
          ),
      ]);
      await wait(250);
    }
    await submit(false);
    await count("contact_form_submit", 0);
    await submit(true);
    await count("contact_form_submit", 1);
    await p
      .locator('a[href="/quote"]')
      .first()
      .evaluate((a) => (a as HTMLElement).click());
    await p.waitForURL(base + "/quote");
    await wait(700);
    await count("quote_click", 1);
    await count("page_view", 2);
    await submit(true);
    await count("quote_request", 1);
    await p
      .locator('a[href="/catalogue"]')
      .first()
      .evaluate((a) => (a as HTMLElement).click());
    await p.waitForURL(base + "/catalogue");
    await wait(500);
    await click('a[download],a[href*=".pdf"],a[href*="/api/pdf/catalogue"]');
    await count("catalogue_download", 1);
    await count("page_view", 3);
    assert.equal(tags.length, 1);
    console.log(await events());
    await p.evaluate(() => localStorage.setItem("po-consent", "no"));
    await p.reload();
    await wait(500);
    assert.equal(tags.length, 1);
    assert.equal(await p.evaluate(() => typeof window.gtag), "undefined");
    console.log("Consent and GA4 production checks passed");
  } finally {
    await browser?.close();
    child.kill();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
