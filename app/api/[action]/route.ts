import { randomUUID } from "node:crypto";
import { z } from "zod";
import { currentName, database, query, saveProducts, site, tables } from "@/lib/db";
import {
  login,
  logout,
  limit,
  identity,
  notify,
  mailSetupIssue,
} from "@/lib/security";
import {
  inquiry,
  category,
  product,
  content,
  statusList,
  links,
} from "@/lib/schema";
import sharp from "sharp";

const result = (body: object = { ok: true }) => Response.json(body);
const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
type Params = { params: Promise<{ action: string }> };
async function inbox() {
  return query(
    "select e.*,c.name,c.company,c.email,c.phone,c.whatsapp,c.country,coalesce((select json_agg(i) from enquiry_items i where i.ref=e.ref),'[]') items,exists(select 1 from outbox o where o.ref=e.ref and recipient='sales' and sent_at is null) sales_pending,(select count(*) from outbox o where o.ref=e.ref and sent_at is null) pending from enquiries e join customers c on e.customer=c.id order by e.created_at desc",
  );
}
export async function GET(_: Request, { params }: Params) {
  const user = await identity();
  if (!user || (await params).action !== "admin")
    return fail("Sign in required", 401);
  return result({
    user,
    enquiries: await inbox(),
    mailIssue: mailSetupIssue(),
    metrics:
      user.role === "admin"
        ? await query(
            "select event, page, sum(hits)::int as hits from site_metrics where day >= current_date - 29 group by event,page order by sum(hits) desc,event,page",
          )
        : null,
    admin: user.role === "admin" ? await site(true) : null,
  });
}
export async function POST(req: Request, { params }: Params) {
  const { action } = await params;
  const origin = req.headers.get("origin");
  const host = req.headers.get("host") || new URL(req.url).host;
  const allowed = process.env.SITE_URL
    ? [new URL(process.env.SITE_URL).origin]
    : ["https://" + host, "http://" + host];
  if (origin && !allowed.includes(origin)) return fail("Invalid origin", 403);
  if (req.headers.get("sec-fetch-site") === "cross-site")
    return fail("Invalid origin", 403);
  try {
    const publicRequest = ["login", "enquiry", "newsletter"].includes(action);
    const ip =
      req.headers
        .get(process.env.IP_HEADER || "x-vercel-forwarded-for")
        ?.split(",")[0] || "local";
    if (action === "metrics") {
      if (
        !origin ||
        !req.headers.get("content-type")?.startsWith("application/json") ||
        Number(req.headers.get("content-length") || Infinity) > 512
      )
        return fail("Invalid report");
      if (!(await limit("metrics:" + ip, 180)))
        return fail("Too many reports", 429);
      const { event, page, consent } = z
        .object({
          event: z.enum([
            "page_view",
            "product_view",
            "catalogue_download",
            "add_to_enquiry",
            "sample_request",
            "enquiry_submission",
            "whatsapp_click",
            "email_click",
            "quote_click",
            "quote_request",
            "contact_form_submit",
            "render_error",
            "client_error",
            "promise_error",
            "asset_error",
          ]),
          page: z.string().max(50),
          consent: z.boolean(),
        })
        .strict()
        .parse(await req.json());
      const error = event.endsWith("_error");
      if (!error && !consent) return fail("Consent required", 403);
      const group =
        ["home", "category"].includes(page) || Object.hasOwn(links, "/" + page)
          ? page
          : "other";
      await query(
        "insert into site_metrics(event,page) values ($1,$2) on conflict(day,event,page) do update set hits=site_metrics.hits+1",
        [event, group],
      );
      if (error)
        console.error(
          JSON.stringify({
            event,
            page: group,
            time: new Date().toISOString(),
          }),
        );
      return new Response(null, { status: 204 });
    }
    if (
      publicRequest &&
      !(await limit(action + ip, action === "login" ? 10 : 20))
    )
      return fail("Please wait before trying again.", 429);
    const user = publicRequest ? null : await identity();
    if (!publicRequest && !user) return fail("Sign in required", 401);
    if (action === "logout") {
      await logout();
      return result();
    }
    if (action === "upload") {
      if (user.role !== "admin") return fail("Restricted", 403);
      if (Number(req.headers.get("content-length") || Infinity) > 4_000_000)
        return fail("Maximum upload is 4 MB.");
      let buf: Buffer = Buffer.from(await req.arrayBuffer()),
        mime = req.headers.get("content-type");
      if (mime === "application/pdf") {
        if (
          buf.toString("ascii", 0, 5) !== "%PDF-" ||
          /\/(JavaScript|JS|Launch|OpenAction|EmbeddedFile|RichMedia)\b/.test(
            buf.toString("latin1"),
          )
        )
          return fail("Use a static PDF.");
      } else if (mime === "model/gltf-binary") {
        if (
          buf.toString("ascii", 0, 4) !== "glTF" ||
          buf.readUInt32LE(4) !== 2 ||
          buf.readUInt32LE(8) !== buf.length
        )
          return fail("Use a GLB 2 file.");
        let gltf = JSON.parse(
          buf.toString("utf8", 20, 20 + buf.readUInt32LE(12)),
        );
        if (
          [...(gltf.buffers || []), ...(gltf.images || [])].some((x) => x.uri)
        )
          return fail("Use embedded assets only.");
      } else if (
        ["image/png", "image/jpeg", "image/webp"].includes(mime || "")
      ) {
        buf = await sharp(buf, { limitInputPixels: 24000000 })
          .resize({
            width: 2000,
            height: 2000,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 81 })
          .toBuffer();
        mime = "image/webp";
      } else return fail("Unsupported file format.");
      const [asset] = await query(
        "insert into assets(mime,bytes) values($1,$2) returning id",
        [mime, buf],
      );
      await query("insert into audit(actor,action,subject) values($1,$2,$3)", [
        user.email,
        "upload",
        asset.id,
      ]);
      return result({ url: "/api/files/" + asset.id });
    }
    if (Number(req.headers.get("content-length") || Infinity) > 180000)
      return fail("Request too large", 413);
    const body = await req.json();
    if (action === "login") {
      const x = z
        .object({ email: z.email().max(254), password: z.string().max(512) })
        .parse(body);
      return (await login(x.email, x.password))
        ? result()
        : fail("Sign-in failed", 401);
    }
    if (action === "newsletter") {
      const { email } = z
        .object({
          email: z.email().max(254).toLowerCase(),
          website: z.literal("").optional(),
        })
        .strict()
        .parse(body);
      await query(
        "insert into subscribers(email) values($1) on conflict do nothing",
        [email],
      );
      return result();
    }
    if (action === "enquiry") {
      const {
        name,
        email,
        company,
        country,
        phone,
        whatsapp,
        items,
        type,
        website,
        ...details
      } = inquiry.parse(body);
      if (!(await limit("mail:" + email.toLowerCase(), 5)))
        return fail("Please wait before submitting another request.", 429);
      const ref = "PO-" + randomUUID().slice(0, 13).toUpperCase();
      await (
        await database()
      ).tx(async (q) => {
        const [customer] = await q(
          "insert into customers(name,company,email,country,phone,whatsapp) values($1,$2,$3,$4,$5,$6) returning id",
          [name, company, email, country, phone, whatsapp],
        );
        await q(
          "insert into enquiries(ref,customer,type,details) values($1,$2,$3,$4)",
          [ref, customer.id, type, JSON.stringify(details)],
        );
        for (const item of items) {
          let [p] = await q(
            "select name,array(select value from variants where product=$1) variants from products where id=$1 and published for share",
            [item.id],
          );
          if (
            !p ||
            !(p.variants.length
              ? p.variants.includes(item.variant)
              : !item.variant)
          )
            throw Error("Invalid product");
          p.name = currentName(item.id, p.name);
          await q(
            "insert into enquiry_items(ref,product,name,variant,quantity,unit,custom,sample) values($1,$2,$3,$4,$5,$6,$7,$8)",
            [
              ref,
              item.id,
              p.name,
              item.variant,
              item.quantity,
              item.unit,
              item.custom,
              type === "Samples" || item.sample,
            ],
          );
        }
        if (type === "Samples" || items.some((i) => i.sample))
          await q("insert into sample_requests values($1)", [ref]);
        await q(
          "insert into outbox values($1,'sales',null),($1,'customer',null)",
          [ref],
        );
      });
      const delivery = await notify(ref).catch(() => {
        console.error("Notification pending", ref);
        return { salesPending: true };
      });
      return result({ ref, salesPending: delivery.salesPending });
    }
    if (action === "retry") {
      const delivery = await notify(z.string().max(32).parse(body.ref));
      return result(delivery);
    }
    await (
      await database()
    ).tx(async (q) => {
      let subject = "";
      if (action === "status") {
        let { ref, status, assignee, notes } = z
          .object({
            ref: z.string().max(32),
            status: z.enum(statusList),
            assignee: z.string().max(150),
            notes: z.string().max(10000),
          })
          .parse(body);
        await q(
          "update enquiries set status=$1,assignee=$2,notes=$3 where ref=$4",
          [status, assignee, notes, ref],
        );
        subject = ref;
      } else {
        if (user.role !== "admin") throw Error("Restricted");
        const { table, row } = z
          .object({
            table: z.enum(["products", "categories", ...tables]),
            row: z.object({ id: z.string().min(1).max(160) }).passthrough(),
          })
          .parse(body);
        subject = table + "/" + row.id;
        if (action === "delete" && table !== "settings")
          await q("delete from " + table + " where id=$1", [row.id]);
        else if (action !== "save") throw Error("Invalid action");
        else if (table === "products")
          await saveProducts(q, [product.parse(row)]);
        else if (table === "categories") {
          const c = category.parse(row);
          await q(
            "insert into categories(id,name,description,image) values($1,$2,$3,$4) on conflict(id) do update set name=$2,description=$3,image=$4",
            [c.id, c.name, c.description, c.image],
          );
        } else {
          const x = content[table].parse(row);
          await q(
            "insert into " +
              table +
              "(id,data) values($1,$2) on conflict(id) do update set data=$2",
            [x.id, JSON.stringify(x)],
          );
        }
      }
      await q("insert into audit(actor,action,subject) values($1,$2,$3)", [
        user.email,
        action,
        subject,
      ]);
    });
    return result();
  } catch (e) {
    if (e instanceof z.ZodError)
      return fail(
        e.issues
          .map((x) => x.path.join(".") + " " + x.message)
          .join(", ")
          .slice(0, 300),
      );
    if (!(
      e instanceof SyntaxError ||
      (e instanceof Error &&
        ["Restricted", "Invalid product"].includes(e.message))
    ))
      console.error(
        JSON.stringify({
          event: "api_error",
          action: ["login", "newsletter", "enquiry", "upload", "save"].includes(
            action,
          )
            ? action
            : "other",
        }),
      );
    if (e instanceof Error && e.message === "Restricted")
      return fail("Restricted", 403);
    return fail(
      "Unable to save. Check the fields, file format and product references.",
    );
  }
}
