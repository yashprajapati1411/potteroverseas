import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";
import { database, staff } from "../lib/db";
import { links } from "../lib/schema";
import cats from "../data/categories.json";
import products from "../data/products.json";
import { article } from "../lib/seed";
async function smoke() {
  const port = "3023",
    base = "http://127.0.0.1:" + port;
  process.env.DATABASE_URL = "";
  process.env.PG_LOCAL = ".local/test-" + randomBytes(5).toString("hex");
  process.env.RESEND_API_KEY = "";
  process.env.SITE_URL = base;
  const password = randomBytes(24).toString("hex");
  await staff("qa@example.invalid", password, "admin");
  await staff("sales@example.invalid", password, "sales");
  await (await database()).close();
  const child = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      port,
    ],
    { windowsHide: true, stdio: "inherit" },
  );
  try {
    let ok = false;
    for (let i = 0; i < 50 && !ok; i++) {
      await delay(500);
      ok = await fetch(base + "/robots.txt")
        .then((x) => x.ok)
        .catch(() => false);
    }
    assert.ok(ok);
    let cookie = "";
    const req = (action: string, body?: unknown) =>
      fetch(base + "/api/" + action, {
        method: body ? "POST" : "GET",
        headers: { cookie, origin: base, "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
    assert.equal((await req("admin")).status, 401);
    assert.equal((await req("save", {})).status, 401);
    const metric = { event: "page_view", page: "products", consent: false };
    assert.equal((await req("metrics", metric)).status, 403);
    assert.equal(
      (await req("metrics", { ...metric, consent: true })).status,
      204,
    );
    assert.equal(
      (await req("metrics", { ...metric, event: "client_error" })).status,
      204,
    );
    assert.equal(
      (await req("metrics", { ...metric, extra: "unexpected" })).status,
      400,
    );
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
      message: "",
      website: "",
      items: products.slice(0, 2).map((p) => ({
        id: p.id,
        quantity: 100,
        unit: "Pieces",
        custom: "",
        variant: "",
        sample: true,
      })),
    };
    for (const type of ["Quote", "Samples"])
      assert.ok((await (await req("enquiry", { ...form, type })).json()).ref);
    for (const email of ["sales@example.invalid", "qa@example.invalid"]) {
      let login = await req("login", { email, password });
      assert.ok(login.ok);
      cookie = login.headers.get("set-cookie")!.split(";")[0];
      let data = await (await req("admin")).json();
      assert.equal(data.enquiries.length, 2);
      if (data.admin) assert.equal(data.metrics.length, 2);
      else assert.equal(data.metrics, null);
      const ref = data.enquiries[0].ref;
      assert.equal(
        (
          await req("status", {
            ref,
            status: "Contacted",
            notes: "Test note",
            assignee: "Staff",
          })
        ).status,
        200,
      );
      let saved = await req("save", { table: "products", row: products[0] });
      if (!data.admin) assert.equal(saved.status, 403);
      else {
        assert.equal(saved.status, 200);
        let upload = await fetch(base + "/api/upload", {
          method: "POST",
          body: readFileSync("public/bowl.webp"),
          headers: { cookie, "Content-Type": "image/webp" },
        });
        assert.equal(upload.status, 200);
        assert.equal(
          (await fetch(base + (await upload.json()).url)).status,
          200,
        );
      }
      await req("logout", {});
      assert.equal((await req("admin")).status, 401);
    }
    console.log(
      "Sessions, access control, enquiries, notes, product update, file upload and retrieval OK",
    );
    const paths = [
      ...Object.keys(links),
      ...cats.map((c) => "/category/" + c.id),
      ...products.map((p) => "/products/" + p.id),
      ...article.map((a) => "/resources/" + a.id),
      "/admin",
      "/robots.txt",
      "/sitemap.xml",
      "/api/pdf/catalogue",
    ];
    let count = 0;
    for (const path of paths) {
      const res = await fetch(base + path);
      assert.equal(res.status, 200, path);
      if (path.startsWith("/products/"))
        assert.ok(
          (await res.text()).includes("Technical specifications"),
          path,
        );
      else await res.arrayBuffer();
      count++;
    }
    assert.equal((await fetch(base + "/not-a-page")).status, 404);
    console.log(count, "successful routes and custom 404");
  } finally {
    child.kill();
  }
}
smoke().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
