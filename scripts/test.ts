import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { database, query, site, staff, saveProducts } from "../lib/db";
import { notify } from "../lib/security";
import { POST } from "../app/api/[action]/route";
import { GET as pdf } from "../app/api/pdf/[id]/route";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { matches } from "../lib/schema";
async function test() {
  delete process.env.DATABASE_URL;
  delete process.env.RESEND_API_KEY;
  delete process.env.MAIL_FROM;
  delete process.env.VERCEL;
  process.env.PG_LOCAL = "memory://";
  const db = await database();
  try {
    const data = await site();
    const productsForTest = (await site(true)).products;
    assert.equal(data.products.length, 84);
    assert.equal(data.categories.length, 10);
    assert.equal(
      data.products.filter((p) => matches(p, "10 inch Round Plate")).length,
      1,
    );
    assert.deepEqual(
      data.products.filter((p) => matches(p, "8x8 3cp")).map((p) => p.id),
      ["clamshell-8x8-3cp"],
    );
    for (const p of data.products) {
      assert.ok(p.specs.Material && p.specs["Pieces per carton"], p.name);
      assert.ok(p.images.every((x) => existsSync("public" + x)));
      assert.equal(p.source, "");
      assert.ok(
        p.accessories.every((a) => data.products.some((x) => x.id === a)),
      );
    }
    for (const p of data.products.filter((p) => p.specs.Compartments)) {
      const expected: Record<string, string[]> = {
        "2": ["clamshell-two"],
        "3": [
          "clamshell-three",
          "divided",
          "three",
          "container-three",
          "lid-three",
        ],
        "4": ["quarter", "four"],
        "5": ["meal", "tray-five-lid"],
        "6": ["six"],
        "8": ["eight"],
      };
      assert.ok(
        expected[p.specs.Compartments].includes(p.images[0].slice(1, -5)),
        p.name,
      );
      if (p.category === "Clamshells")
        assert.equal(
          p.images[0],
          p.specs.Compartments === "3"
            ? "/clamshell-three.webp"
            : "/clamshell-two.webp",
        );
    }
    assert.ok(
      productsForTest.every((p) =>
        p.source.startsWith("https://goeco.co.in/product/"),
      ),
    );
    const ctx = (action: string) => ({ params: Promise.resolve({ action }) });
    const send = (action: string, x: unknown) => {
      let body = JSON.stringify(x);
      return POST(
        new Request("http://localhost/api/" + action, {
          method: "POST",
          body,
          headers: { "content-length": String(Buffer.byteLength(body)) },
        }),
        ctx(action),
      );
    };
    const form = {
      type: "Quote",
      name: "Test",
      company: "Test",
      email: "qa@example.invalid",
      country: "Test",
      phone: "+1 (202) 555-0142",
      whatsapp: "",
      port: "",
      date: "",
      terms: "",
      packaging: "",
      label: "",
      message: "Send quote <test> & samples",
      website: "",
      items: data.products.slice(0, 2).map((p, i) => ({
        id: p.id,
        quantity: 123,
        unit: "Pieces",
        custom: "",
        variant: p.variants[0] || "",
        sample: !!i,
      })),
    };
    for (const bad of [
      { ...form, items: [], message: "" },
      { ...form, email: "bad" },
      { ...form, phone: "" },
      { ...form, phone: "000" },
      { ...form, phone: "not a phone number" },
      { ...form, phone: "1234567890123456" },
      { ...form, website: "bot" },
      { ...form, items: [{ ...form.items[0], id: "missing" }] },
    ])
      assert.equal((await send("enquiry", bad)).status, 400);
    assert.equal((await query("select * from customers")).length, 0);
    for (const type of ["Quote", "Samples"]) {
      const saved = await (await send("enquiry", { ...form, type })).json();
      assert.ok(saved.ref);
      assert.equal(saved.salesPending, true);
    }
    assert.equal((await query("select * from enquiry_items")).length, 4);
    assert.equal((await query("select * from sample_requests")).length, 2);
    assert.equal((await query("select * from outbox")).length, 4);
    const [{ ref }] = await query(
      "select ref from enquiries where type='Quote'",
    );
    const requests: any[] = [];
    const realFetch = globalThis.fetch;
    try {
      globalThis.fetch = async (_url, options) => {
        requests.push(JSON.parse(String(options?.body)));
        return Response.json({ id: "mock-message" });
      };
      process.env.RESEND_API_KEY = "test-only";
      process.env.MAIL_FROM = "noreply@example.invalid";
      assert.equal((await notify(ref)).salesPending, false);
      await notify(ref);
      assert.equal(requests.length, 2);
      const sale = requests.find(
        (r) => r.to[0] === "contact@potteroverseas.com",
      );
      assert.equal(sale.reply_to, form.email);
      assert.ok(sale.text.includes(form.phone) && sale.text.includes(ref));
      assert.ok(
        sale.text.includes(data.products[0].name) &&
          sale.text.includes("123 Pieces") &&
          sale.text.includes("Sample requested"),
      );
      assert.ok(
        sale.html.includes("&lt;test&gt;") && !sale.html.includes("<test>"),
      );
      const receipt = requests.find((r) => r.to[0] === form.email);
      assert.ok(
        receipt.text.includes(ref) && !receipt.text.includes(form.phone),
      );
      assert.equal(receipt.reply_to, "contact@potteroverseas.com");
      assert.equal(requests[0], sale);
      const attempts: { key: string | null; to: string }[] = [];
      let responses = [403, 503, 200, 422, 200, 200, 200];
      globalThis.fetch = async (_url, options) => {
        const body = JSON.parse(String(options?.body));
        attempts.push({
          key: new Headers(options?.headers).get("Idempotency-Key"),
          to: body.to[0],
        });
        const status = responses.shift()!;
        return Response.json(
          status === 200 ? { id: "mock-id" } : { error: "mock" },
          { status },
        );
      };
      const failed = await (await send("enquiry", form)).json();
      assert.ok(failed.ref && failed.salesPending);
      assert.equal(attempts.length, 1);
      assert.equal(attempts[0].to, "contact@potteroverseas.com");
      assert.equal(attempts[0].key, failed.ref + "-sales");
      const recovered = await notify(failed.ref);
      assert.equal(recovered.salesPending, false);
      assert.match(recovered.issue, /Customer receipt pending/);
      assert.deepEqual(attempts[1], attempts[0]);
      assert.deepEqual(attempts[2], attempts[0]);
      assert.equal(attempts[3].to, form.email);
      assert.equal((await notify(failed.ref)).issue, "");
      assert.equal(attempts[4].to, form.email);
      const confirmed = await (await send("enquiry", form)).json();
      assert.ok(confirmed.ref);
      assert.equal(confirmed.salesPending, false);
      assert.equal(attempts[5].to, "contact@potteroverseas.com");
      assert.equal(attempts[6].to, form.email);
      assert.equal(responses.length, 0);
      console.log(
        "Quote submission, rejected sender, transient retry and separate receipt recovery passed",
      );
    } finally {
      globalThis.fetch = realFetch;
      delete process.env.RESEND_API_KEY;
      delete process.env.MAIL_FROM;
    }
    assert.equal((await send("newsletter", { email: form.email })).status, 200);
    assert.equal(
      (await send("newsletter", { email: form.email, website: "bot" })).status,
      400,
    );
    await staff(
      "test@example.invalid",
      randomBytes(16).toString("hex"),
      "admin",
    );
    await db.tx((q) =>
      saveProducts(q, [{ ...productsForTest[0], published: false }]),
    );
    assert.equal((await site()).products.length, 83);
    await db.tx((q) => saveProducts(q, [productsForTest[0]]));
    mkdirSync("tmp/pdfs", { recursive: true });
    for (const id of [
      "catalogue",
      "10-round-plate",
      data.products.at(-1)!.id,
    ]) {
      const file = await pdf(new Request("http://localhost"), {
        params: Promise.resolve({ id }),
      });
      const bytes = Buffer.from(await file.arrayBuffer());
      writeFileSync("tmp/pdfs/" + id + ".pdf", bytes);
      const pdfDoc = await PDFDocument.load(bytes);
      if (id === "catalogue") {
        assert.equal(pdfDoc.getPageCount(), 20);
        assert.equal(
          pdfDoc.getPage(1).node.Annots()?.size(),
          data.categories.length + 1,
        );
        const linkedProducts = pdfDoc
          .getPages()
          .slice(3, -1)
          .reduce((sum, p) => sum + (p.node.Annots()?.size() || 0) - 1, 0);
        assert.equal(linkedProducts, data.products.length);
      }
      console.log(id, pdfDoc.getPageCount(), "pages");
    }
    console.log(
      "Catalogue integrity, validation, transaction rollback, multi-item quote, samples, email queue, newsletter, publishing and PDFs passed",
    );
  } finally {
    await db.close();
  }
}
test().catch((e) => {
  console.error(e);
  process.exit(1);
});
