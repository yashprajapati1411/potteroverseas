const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict");
const base = "http://127.0.0.1:3015";
async function test() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 850 },
    });
    page.on("pageerror", (e) => console.log(e.message));
    await page.goto(base + "/products");
    await page.getByRole("button", { name: "Decline" }).click();
    await page.getByRole("button", { name: "Filters", exact: true }).click();
    await page.locator(".fields select").first().selectOption("PET");
    assert.equal(await page.locator(".card").count(), 4);
    await page.getByText("Clear filters").click();
    await page.getByLabel("Compare", { exact: true }).first().check();
    await page.getByLabel("Compare", { exact: true }).nth(1).check();
    await page.getByText("Compare 2 products").click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByLabel("List view").click();
    await page.getByRole("button", { name: "Quick View" }).first().click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    console.log("Filters, comparison, list, modal OK");
    await page.goto(base + "/products/9x6-1000-ml-container");
    await page.waitForTimeout(400);
    await page.locator(".detail select").first().selectOption("White");
    await page.getByText("Add to Enquiry").click();
    await page.waitForTimeout(250);
    await page.goto(base + "/products/10-round-plate");
    await page.waitForTimeout(500);
    await page.getByText("Explore 3D").click();
    await page.waitForTimeout(2000);
    await page.screenshot({ path: "tmp/detail.jpg" });
    await page.getByText("Request Sample", { exact: true }).click();
    await page.locator(".orderItem").first().waitFor();
    assert.equal(await page.locator(".orderItem").count(), 2);
    await page.getByLabel("Quantity").first().fill("200");
    await page.getByLabel("Full name").fill("Internal Test");
    await page.getByLabel("Company name").fill("Local Test");
    await page.getByLabel("Business email").fill("qa@example.invalid");
    await page.getByLabel("Country").fill("Test");
    const phone = page.getByLabel("Contact number");
    assert.equal(await phone.evaluate((input) => input.checkValidity()), false);
    await phone.fill("123");
    assert.equal(await phone.evaluate((input) => input.checkValidity()), false);
    await phone.fill("+1 (202) 555-0142");
    assert.equal(await phone.evaluate((input) => input.checkValidity()), true);
    await page
      .getByRole("button", { name: "Request Samples" })
      .click({ timeout: 10000 });
    await page.getByText("Enquiry received").waitFor();
    console.log("End-to-end variant and combined sample request OK");
    await page.goto(base);
    await page.waitForTimeout(800);
    for (const [sel, n] of [
      [".cupRange", 0],
      [".material", 0],
      [".collections", 0],
    ]) {
      const target = page.locator(sel).nth(n);
      await target.evaluate((el) =>
        window.scrollTo({
          top:
            el.getBoundingClientRect().top +
            scrollY +
            (el.clientHeight - innerHeight) * 0.82,
          behavior: "instant",
        }),
      );
      await page.waitForTimeout(1350);
      await page.screenshot({ path: "tmp/" + sel.slice(1) + n + ".jpg" });
    }
  } finally {
    await browser.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exit(1);
});
