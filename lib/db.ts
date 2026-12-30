import { readFileSync, mkdirSync } from "node:fs";
import { randomBytes, scryptSync } from "node:crypto";
import { Pool } from "pg";
import { cache } from "react";
import { product, type Product, type Site } from "./schema";
import categories from "../data/categories.json";
import * as seed from "./seed";
import products from "../data/products.json";
import legacyImages from "../data/legacy-images.json";

import previousSpecs from "../data/previous-specs.json";

// Existing databases seed only once. Apply the catalogue revision to known
// defaults on read without writing on requests or replacing staff edits.
const currentProducts = new Map<string, Product>(
  product
    .array()
    .parse(products)
    .map((p) => [p.id, p]),
);
const previous: Record<
  string,
  { name?: string; description?: string; specs: Record<string, string | null> }
> = previousSpecs;
export function currentName(id: string, name: string) {
  return previous[id]?.name === name
    ? (currentProducts.get(id)?.name ?? name)
    : name;
}
export function applyCatalogueRevision(p: Product) {
  const old = previous[p.id],
    current = currentProducts.get(p.id);
  if (!old || !current || current.category !== p.category) return p;
  p.name = currentName(p.id, p.name);
  if (p.description === old.description) p.description = current.description;
  for (const [key, value] of Object.entries(old.specs)) {
    if ((p.specs[key] ?? null) === value) p.specs[key] = current.specs[key];
  }
  return p;
}

const replacements = new Map(products.map((p) => [p.id, p.images[0]]));
function updateIllustration(p: Product) {
  // Replace only known old stock images. Preserve staff-uploaded media.
  const previous = (legacyImages as Record<string, string>)[p.id];
  const current = replacements.get(p.id);
  if (previous && current && p.images[0] === previous) p.images[0] = current;
  return p;
}

type Query = (sql: string, params?: unknown[]) => Promise<any[]>;
type Db = {
  query: Query;
  tx: <T>(f: (q: Query) => Promise<T>) => Promise<T>;
  close: () => Promise<void>;
};
const wrap =
  (db: any): Query =>
  async (sql, args = []) =>
    (await db.query(sql, args)).rows;
async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      connectionTimeoutMillis: 8000,
    });
    return {
      query: wrap(pool),
      close: () => pool.end(),
      async tx(f) {
        const client = await pool.connect();
        try {
          await client.query("begin");
          const value = await f(wrap(client));
          await client.query("commit");
          return value;
        } catch (e) {
          await client.query("rollback");
          throw e;
        } finally {
          client.release();
        }
      },
    };
  }
  if (process.env.VERCEL) throw Error("Configure PostgreSQL before deployment");
  const { PGlite } = await import("@electric-sql/pglite");
  mkdirSync(".local", { recursive: true });
  const pg = new PGlite(process.env.PG_LOCAL || ".local/database");
  await pg.waitReady;
  return {
    query: wrap(pg),
    tx: (f) => pg.transaction((tx) => f(wrap(tx))),
    close: () => pg.close(),
  };
}
const runtime = globalThis as typeof globalThis & { potter?: Promise<Db> };
export function database() {
  return (runtime.potter ??= start());
}
export const query: Query = async (...args) =>
  (await database()).query(...args);
export const digest = (
  password: string,
  salt = randomBytes(16).toString("hex"),
) => salt + "." + scryptSync(password, salt, 64).toString("hex");
export async function saveProducts(q: Query, rows: Product[]) {
  for (const p of rows) {
    await q(
      "insert into products values ($1,$2,$3,$4,$5,$6,$7,$8,now()) on conflict(id) do update set name=$2,category=$3,description=$4,source=$5,verification=$6,published=$7,featured=$8,updated_at=now()",
      [
        p.id,
        p.name,
        p.category,
        p.description,
        p.source,
        p.verification,
        p.published,
        p.featured,
      ],
    );
  }
  for (const p of rows) {
    for (const [table, list] of Object.entries({
      variants: p.variants,
      images: p.images,
      models: p.model ? [p.model] : [],
      documents: p.document ? [p.document] : [],
      accessories: p.accessories,
      applications: p.applications,
    })) {
      await q("delete from " + table + " where product=$1", [p.id]);
      if (list.length)
        await q(
          "insert into " +
            table +
            " select $1,value" +
            (table === "images" ? ",ordinality" : "") +
            " from jsonb_array_elements_text($2::jsonb) with ordinality",
          [p.id, JSON.stringify(list)],
        );
    }
    await q("delete from specifications where product=$1", [p.id]);
    await q(
      "insert into specifications select $1,key,value from jsonb_each_text($2::jsonb)",
      [p.id, JSON.stringify(p.specs)],
    );
  }
}
export const tables = [
  "faq",
  "article",
  "market",
  "certificate",
  "settings",
] as const;
export async function initialize(db: Db) {
  await db.tx(async (q) => {
    const migration = readFileSync("db/001.sql", "utf8");
    const [head, body] = migration.split("do $$");
    for (const sql of head.split(";").filter((s) => s.trim())) await q(sql);
    await q("do $$" + body);
    if (!(await q("select id from settings")).length) {
      for (const c of categories)
        await q(
          "insert into categories(id,name,description,image) values($1,$2,$3,$4)",
          [c.id, c.name, c.description, c.image],
        );
      await saveProducts(q, product.array().parse(products));
      for (const table of ["faq", "article", "market", "settings"] as const)
        for (const row of table === "settings" ? [seed.settings] : seed[table])
          await q("insert into " + table + " values($1,$2,now())", [
            row.id,
            JSON.stringify(row),
          ]);
    }
  });
}
async function start() {
  const db = await connect();
  if (
    !process.env.DATABASE_URL &&
    !(await db.query("select to_regclass('public.site_metrics') as ready"))[0]
      .ready
  )
    await initialize(db);
  return db;
}
export const site = cache(async (admin = false): Promise<Site> => {
  const result: any = {};
  await Promise.all([
    ...tables.map(async (table) => {
      const rows = (
        await query("select data from " + table + " order by created_at,id")
      ).map((x) => x.data);
      result[table] = table === "settings" ? rows[0] : rows;
    }),
    query(
      "select id,name,description,image from categories order by position",
    ).then((x) => (result.categories = x)),
    query(`select p.*,coalesce((select jsonb_object_agg(label,value) from specifications where product=p.id),'{}') as specs,
 array(select value from images where product=p.id order by position) images,
 array(select value from variants where product=p.id) variants,
 array(select value from applications where product=p.id) applications,
 array(select value from accessories where product=p.id) accessories,
 coalesce((select value from models where product=p.id),'') as model,
 coalesce((select value from documents where product=p.id),'') as document
 from products p ${admin ? "" : "where published"} order by featured desc,name`).then(
      (x) =>
        (result.products = product
          .array()
          .parse(x)
          .map(applyCatalogueRevision)
          .map(updateIllustration)),
    ),
  ]);
  if (!admin) {
    const config = result.settings;
    for (const key of ["email", "phone", "address", "whatsapp"] as const)
      config[key] ||= seed.settings[key];
    for (const c of result.categories)
      if (
        c.id === "paper-cups" &&
        c.description ===
          "Single wall, double wall, ripple and ice cream formats."
      )
        c.description =
          "Compare ripple wall, single wall and double wall paper cups by size, paper weight and carton quantity.";
    result.faq = result.faq.filter(
      (entry: Site["faq"][number]) =>
        entry.question !== "How are payment terms set?",
    );
    for (const p of result.products) {
      p.source = "";
      p.verification = "";
    }

    result.categories = result.categories.filter((c: any) =>
      result.products.some((p: Product) => p.category === c.name),
    );
    result.certificate = result.certificate.filter(
      (c: any) => c.expires >= new Date().toISOString().slice(0, 10),
    );
  }
  return result;
});
export async function staff(email: string, password: string, role: string) {
  if (password.length < 14 || !email || !["admin", "sales"].includes(role))
    throw Error(
      "Set an email, role and a password with at least 14 characters",
    );
  await (
    await database()
  ).tx(async (q) => {
    await q(
      "insert into staff values($1,$2,$3) on conflict(email) do update set hash=$2,role=$3",
      [email.toLowerCase(), digest(password), role],
    );
    await q("delete from sessions where staff=$1", [email.toLowerCase()]);
  });
}
